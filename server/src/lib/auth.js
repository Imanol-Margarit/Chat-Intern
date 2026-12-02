import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export function signToken(user) {
  return jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

// Serveix tant per a les peticions HTTP com per al handshake de Socket.io
export async function getUserFromToken(token) {
  if (!token) throw new Error('Token absent');
  const payload = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(payload.sub);
  if (!user) throw new Error('Usuari inexistent');
  return user;
}
