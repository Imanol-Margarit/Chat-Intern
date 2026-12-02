import { Router } from 'express';
import User, { publicUser } from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// GET /api/users -> tots els usuaris excepte jo mateix
router.get('/', requireAuth, async (req, res) => {
  const users = await User.find({ _id: { $ne: req.user._id } }).sort({ name: 1 });
  res.json({ users: users.map(publicUser) });
});

export default router;
