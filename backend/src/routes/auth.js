import { Router } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';
import Booking from '../models/Booking.js';
import { requireAuth, requireGuest } from '../middleware/auth.js';

const router = Router();

function signToken(user) {
  return jwt.sign({ sub: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
}

router.post(
  '/register',
  body('name').trim().notEmpty(),
  body('email').isEmail(),
  body('password').isLength({ min: 8 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, email, password } = req.body;
    const normalized = email.toLowerCase();
    if (await User.findOne({ email: normalized })) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email: normalized,
      passwordHash,
      role: 'guest',
    });
    const token = signToken(user);
    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  }
);

router.post(
  '/guest/login',
  body('email').isEmail(),
  body('password').notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase(), role: 'guest' });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    const token = signToken(user);
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  }
);

router.post('/admin/passcode', body('passcode').notEmpty(), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const expected = process.env.ADMIN_PASSWORD || '2233';
  if (req.body.passcode !== expected) {
    return res.status(401).json({ message: 'Invalid passcode' });
  }

  const email = (process.env.ADMIN_EMAIL || 'admin@mashpifarms.com').toLowerCase();
  const user = await User.findOne({ email, role: 'admin' });
  if (!user) {
    return res.status(503).json({ message: 'Admin account not set up. Run npm run seed in backend.' });
  }

  const token = signToken(user);
  res.json({
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
});

router.post(
  '/login',
  body('email').isEmail(),
  body('password').notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin login only' });
    }
    const token = signToken(user);
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  }
);

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

router.get('/my-bookings', requireAuth, requireGuest, async (req, res) => {
  const email = String(req.user.email || '').trim().toLowerCase();
  const bookings = await Booking.find({
    guestEmail: { $regex: new RegExp(`^${email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
  })
    .populate('cottage', 'name slug heroImage')
    .sort({ createdAt: -1 })
    .limit(50);
  res.json(bookings);
});

export default router;