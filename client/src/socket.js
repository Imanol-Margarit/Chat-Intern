import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:4000';

// Crea una connexió Socket.io autenticada amb el token de sessió
export function createSocket(token) {
  return io(SOCKET_URL, { auth: { token } });
}
