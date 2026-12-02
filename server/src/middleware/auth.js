import { getUserFromToken } from '../lib/auth.js';

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  try {
    req.user = await getUserFromToken(token);
    next();
  } catch {
    res.status(401).json({ message: 'Sessió no vàlida o caducada' });
  }
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Cal ser administrador' });
  }
  next();
}
