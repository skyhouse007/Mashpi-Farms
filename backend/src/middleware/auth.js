import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function requireAuth(req, res, next) {
  if (process.env.ADMIN_SKIP_AUTH === 'true') {
    req.user = { _id: 'dev-skip-auth', role: 'admin', email: 'dev@local' };
    return next();
  }

  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  try {
    const token = header.slice(7);
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub).select('-passwordHash');
    if (!user) return res.status(401).json({ message: 'Invalid token' });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
}

export function requireGuest(req, res, next) {
  if (process.env.ADMIN_SKIP_AUTH === 'true') {
    return res.status(403).json({ message: 'Guest sign-in required' });
  }
  if (req.user?.role !== 'guest') {
    return res.status(403).json({ message: 'Guest account required' });
  }
  next();
}