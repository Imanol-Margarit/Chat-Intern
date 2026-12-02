// Control d'usuaris connectats. Un usuari pot tenir diverses pestanyes obertes,
// per això guardem un conjunt de socket ids per usuari.
const sockets = new Map();

export function addPresence(userId, socketId) {
  if (!sockets.has(userId)) sockets.set(userId, new Set());
  sockets.get(userId).add(socketId);
}

export function removePresence(userId, socketId) {
  const set = sockets.get(userId);
  if (!set) return;
  set.delete(socketId);
  if (set.size === 0) sockets.delete(userId);
}

export function onlineUserIds() {
  return [...sockets.keys()];
}
