import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    // null = missatge al xat general; un id d'usuari = xat privat
    to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    text: { type: String, required: true, trim: true, maxlength: 2000 },
    // Usuaris que han vist el missatge (el destinatari en els privats)
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

messageSchema.index({ from: 1, to: 1, createdAt: -1 });

// Converteix un missatge (amb `from` populat amb el nom) al format que consumeix el client
export function formatMessage(m) {
  return {
    id: m._id.toString(),
    from: m.from
      ? { id: m.from._id.toString(), name: m.from.name }
      : { id: null, name: '(usuari eliminat)' },
    to: m.to ? m.to.toString() : null,
    text: m.text,
    readBy: m.readBy.map(String),
    createdAt: m.createdAt,
  };
}

export default mongoose.model('Message', messageSchema);
