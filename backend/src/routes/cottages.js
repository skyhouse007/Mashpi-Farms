import { Router } from 'express';
import Cottage from '../models/Cottage.js';
import Booking from '../models/Booking.js';
import { datesOverlap } from '../utils/booking.js';
import { serializeCottage, serializeCottages } from '../utils/heroVideo.js';

const router = Router();

router.get('/', async (_req, res) => {
  const cottages = await Cottage.find({ isActive: true }).sort({ bedrooms: 1, name: 1 });
  res.json(serializeCottages(cottages));
});

router.get('/:slug/availability', async (req, res) => {
  const cottage = await Cottage.findOne({ slug: req.params.slug, isActive: true });
  if (!cottage) return res.status(404).json({ message: 'Cottage not found' });

  const { from, to } = req.query;
  if (!from || !to) {
    return res.status(400).json({ message: 'from and to query params required (YYYY-MM-DD)' });
  }

  const bookings = await Booking.find({
    cottage: cottage._id,
    status: 'confirmed',
    checkOutDate: { $gt: new Date(from) },
    checkInDate: { $lt: new Date(to) },
  }).select('checkInDate checkOutDate status');

  const blocked = bookings.map((b) => ({
    checkIn: b.checkInDate,
    checkOut: b.checkOutDate,
    status: b.status,
  }));

  const requestedOverlap = bookings.some((b) =>
    datesOverlap(from, to, b.checkInDate, b.checkOutDate)
  );

  res.json({
    cottageId: cottage._id,
    available: !requestedOverlap,
    blockedRanges: blocked,
    checkInTime: cottage.checkInTime,
    checkOutTime: cottage.checkOutTime,
  });
});

router.get('/:slug', async (req, res) => {
  const cottage = await Cottage.findOne({ slug: req.params.slug, isActive: true });
  if (!cottage) return res.status(404).json({ message: 'Cottage not found' });
  res.json(serializeCottage(cottage));
});

export default router;