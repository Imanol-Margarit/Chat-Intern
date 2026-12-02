import { Router } from 'express';
import mongoose from 'mongoose';
import Message, { formatMessage } from '../models/Message.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// GET /api/messages?with=general | <userId>  -> historial (últims 100 missatges)
router.get('/', requireAuth, async (req, res) => {
  const me = req.user._id;
  const withParam = String(req.query.with || 'general');

  let filter;
  if (withParam === 'general') {
    filter = { to: null };
  } else {
    if (!mongoose.isValidObjectId(withParam)) {
      return res.status(400).json({ message: 'Paràmetre "with" no vàlid' });
    }
    filter = {
      $or: [
        { from: me, to: withParam },
        { from: withParam, to: me },
      ],
    };
  }

  const docs = await Message.find(filter)
    .sort({ createdAt: -1 })
    .limit(100)
    .populate('from', 'name');

  res.json({ messages: docs.reverse().map(formatMessage) });
});

// GET /api/messages/unread -> { general: n, <userId>: n }
router.get('/unread', requireAuth, async (req, res) => {
  const me = req.user._id;

  const [general, byUser] = await Promise.all([
    Message.countDocuments({ to: null, from: { $ne: me }, readBy: { $ne: me } }),
    Message.aggregate([
      { $match: { to: me, readBy: { $ne: me } } },
      { $group: { _id: '$from', count: { $sum: 1 } } },
    ]),
  ]);

  const unread = { general };
  byUser.forEach((row) => {
    unread[row._id.toString()] = row.count;
  });

  res.json({ unread });
});

export default router;
