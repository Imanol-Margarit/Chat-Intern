import mongoose from 'mongoose';
import User from './models/User.js';
import Message, { formatMessage } from './models/Message.js';
import { getUserFromToken } from './lib/auth.js';
import { addPresence, removePresence, onlineUserIds } from './lib/presence.js';

/*
 * Esdeveniments Socket.io
 *
 * Client -> servidor
 *   message:send  { to: null | 'general' | userId, text }  (ack: { ok, message | message })
 *   messages:read { with: 'general' | userId }              (ack: { ok })
 *
 * Servidor -> client
 *   message:new   missatge nou (general o privat)
 *   messages:read { by: userId }  -> l'altre usuari ha llegit els teus missatges privats
 *   users:online  [userId, ...]
 */
export function initSockets(io) {
  // Autenticació: el token JWT viatja a socket.handshake.auth
  io.use(async (socket, next) => {
    try {
      socket.data.user = await getUserFromToken(socket.handshake.auth?.token);
      next();
    } catch {
      next(new Error('No autoritzat'));
    }
  });

  io.on('connection', (socket) => {
    const me = socket.data.user;
    const myId = me._id.toString();

    // Sala personal: permet enviar a totes les pestanyes d'un usuari
    socket.join(`user:${myId}`);
    addPresence(myId, socket.id);
    io.emit('users:online', onlineUserIds());

    socket.on('message:send', async (payload = {}, ack) => {
      try {
        const text = String(payload.text ?? '').trim();
        if (!text) throw new Error('El missatge no pot estar buit');
        if (text.length > 2000) throw new Error('El missatge és massa llarg');

        let to = null;
        if (payload.to && payload.to !== 'general') {
          if (!mongoose.isValidObjectId(payload.to)) throw new Error('Destinatari no vàlid');
          const exists = await User.exists({ _id: payload.to });
          if (!exists) throw new Error('Destinatari no vàlid');
          to = payload.to;
        }

        const doc = await Message.create({ from: me._id, to, text, readBy: [me._id] });
        await doc.populate('from', 'name');
        const message = formatMessage(doc);

        if (to) {
          // Privat: als dos usuaris (totes les seves pestanyes)
          io.to([`user:${to}`, `user:${myId}`]).emit('message:new', message);
        } else {
          io.emit('message:new', message);
        }

        ack?.({ ok: true, message });
      } catch (err) {
        ack?.({ ok: false, message: err.message });
      }
    });

    socket.on('messages:read', async ({ with: other } = {}, ack) => {
      try {
        if (other === 'general') {
          await Message.updateMany(
            { to: null, from: { $ne: me._id }, readBy: { $ne: me._id } },
            { $addToSet: { readBy: me._id } }
          );
        } else if (mongoose.isValidObjectId(other)) {
          const result = await Message.updateMany(
            { from: other, to: me._id, readBy: { $ne: me._id } },
            { $addToSet: { readBy: me._id } }
          );
          // Avisem a l'emissor perquè vegi el "Vist"
          if (result.modifiedCount > 0) {
            io.to(`user:${other}`).emit('messages:read', { by: myId });
          }
        }
        ack?.({ ok: true });
      } catch (err) {
        ack?.({ ok: false, message: err.message });
      }
    });

    socket.on('disconnect', () => {
      removePresence(myId, socket.id);
      io.emit('users:online', onlineUserIds());
    });
  });
}
