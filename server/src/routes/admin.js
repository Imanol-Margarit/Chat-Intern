import { Router } from 'express';
import mongoose from 'mongoose';
import User, { publicUser } from '../models/User.js';
import Message from '../models/Message.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { onlineUserIds } from '../lib/presence.js';

const router = Router();

// Totes les rutes d'admin requereixen sessió i rol d'administrador
router.use(requireAuth, requireAdmin);

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const [totalUsers, totalMessages, messagesLast24h, topSenders] = await Promise.all([
    User.countDocuments(),
    Message.countDocuments(),
    Message.countDocuments({ createdAt: { $gte: since } }),
    Message.aggregate([
      { $group: { _id: '$from', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      { $project: { _id: 0, name: '$user.name', count: 1 } },
    ]),
  ]);

  res.json({
    totalUsers,
    totalMessages,
    messagesLast24h,
    onlineUsers: onlineUserIds().length,
    topSenders,
  });
});

// GET /api/admin/users
router.get('/users', async (req, res) => {
  const online = new Set(onlineUserIds());
  const users = await User.find().sort({ createdAt: -1 });
  res.json({
    users: users.map((u) => ({ ...publicUser(u), online: online.has(u._id.toString()) })),
  });
});

// PATCH /api/admin/users/:id/role  { role: 'user' | 'admin' }
router.patch('/users/:id/role', async (req, res) => {
  const { role } = req.body;
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: 'Id no vàlid' });
  if (!['user', 'admin'].includes(role)) return res.status(400).json({ message: 'Rol no vàlid' });
  if (id === String(req.user._id) && role !== 'admin') {
    return res.status(400).json({ message: 'No pots treure el rol d\'administrador a tu mateix' });
  }

  const user = await User.findByIdAndUpdate(id, { role }, { new: true });
  if (!user) return res.status(404).json({ message: 'Usuari no trobat' });

  res.json({ user: publicUser(user) });
});

export default router;
