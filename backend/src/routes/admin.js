import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import Cottage from '../models/Cottage.js';
import Farm from '../models/Farm.js';
import Booking from '../models/Booking.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireAdmin);

router.get('/stats', async (_req, res) => {
  const [bookingsTotal, revenue, pending, cottages] = await Promise.all([
    Booking.countDocuments(),
    Booking.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]),
    Booking.countDocuments({ status: 'pending' }),
    Cottage.countDocuments({ isActive: true }),
  ]);
  res.json({
    bookingsTotal,
    revenue: revenue[0]?.total || 0,
    pendingBookings: pending,
    activeCottages: cottages,
  });
});

router.get('/bookings', async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit || '50', 10), 200);
  const bookings = await Booking.find()
    .populate('cottage', 'name slug')
    .sort({ createdAt: -1 })
    .limit(limit);
  res.json(bookings);
});

router.patch('/bookings/:id', async (req, res) => {
  const allowed = ['status', 'paymentStatus'];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  const booking = await Booking.findByIdAndUpdate(req.params.id, updates, { new: true }).populate(
    'cottage',
    'name slug'
  );
  if (!booking) return res.status(404).json({ message: 'Not found' });
  res.json(booking);
});

router.get('/cottages', async (_req, res) => {
  res.json(await Cottage.find().sort({ name: 1 }));
});

router.put('/cottages/:id', async (req, res) => {
  const cottage = await Cottage.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!cottage) return res.status(404).json({ message: 'Not found' });
  res.json(cottage);
});

router.get('/farm', async (_req, res) => {
  res.json(await Farm.findOne());
});

router.put(
  '/farm',
  body('heroTitle').optional().isString(),
  async (req, res) => {
    let farm = await Farm.findOne();
    if (!farm) farm = await Farm.create(req.body);
    else {
      Object.assign(farm, req.body);
      await farm.save();
    }
    res.json(farm);
  }
);

export default router;