import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import Cottage from '../models/Cottage.js';
import Farm from '../models/Farm.js';
import Booking from '../models/Booking.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { nightsBetween, datesOverlap, generateConfirmationCode } from '../utils/booking.js';
import { isImageKitConfigured, uploadDataUrl } from '../services/imagekit.js';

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

router.get('/cottages/:id/bookings', async (req, res) => {
  const cottage = await Cottage.findById(req.params.id);
  if (!cottage) return res.status(404).json({ message: 'Cottage not found' });

  const filter = {
    cottage: cottage._id,
    status: { $in: ['pending', 'confirmed'] },
  };
  const { from, to } = req.query;
  if (from) filter.checkOutDate = { $gt: new Date(String(from)) };
  if (to) {
    filter.checkInDate = { ...(filter.checkInDate || {}), $lt: new Date(String(to)) };
  }

  const bookings = await Booking.find(filter).sort({ checkInDate: 1 }).limit(120);
  res.json(bookings);
});

router.post(
  '/bookings',
  body('cottageId').notEmpty(),
  body('guestName').trim().notEmpty(),
  body('guestEmail').isEmail(),
  body('checkInDate').isISO8601(),
  body('checkOutDate').isISO8601(),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const {
        cottageId,
        guestName,
        guestEmail,
        guestPhone,
        checkInDate,
        checkOutDate,
        checkInTime,
        checkOutTime,
        guests,
        specialRequests,
        status,
        paymentStatus,
        guestIdNumber,
        guestIdDocument,
        guestIdDocumentName,
      } = req.body;

      let guestIdDocumentUrl = guestIdDocument || undefined;
      let guestIdDocumentFileId;

      if (guestIdDocumentUrl?.startsWith('data:')) {
        if (!isImageKitConfigured()) {
          if (guestIdDocumentUrl.length > 3_500_000) {
            return res.status(400).json({ message: 'ID document is too large (max about 2.5 MB)' });
          }
        } else {
          const uploaded = await uploadDataUrl(
            guestIdDocumentUrl,
            guestIdDocumentName || 'guest-id',
            'guest-ids'
          );
          guestIdDocumentUrl = uploaded.url;
          guestIdDocumentFileId = uploaded.fileId;
        }
      } else if (guestIdDocumentUrl && !/^https?:\/\//i.test(guestIdDocumentUrl)) {
        return res.status(400).json({ message: 'ID document must be uploaded via ImageKit' });
      }

      const cottage = await Cottage.findById(cottageId);
      if (!cottage) return res.status(404).json({ message: 'Cottage not found' });

      const nights = nightsBetween(checkInDate, checkOutDate);
      if (nights < 1) {
        return res.status(400).json({ message: 'Check-out must be after check-in' });
      }
      if (guests && guests > cottage.maxGuests) {
        return res.status(400).json({ message: `Maximum ${cottage.maxGuests} guests` });
      }

      const conflicts = await Booking.find({
        cottage: cottage._id,
        status: { $in: ['pending', 'confirmed'] },
      });

      const hasConflict = conflicts.some((b) =>
        datesOverlap(checkInDate, checkOutDate, b.checkInDate, b.checkOutDate)
      );
      if (hasConflict) {
        return res.status(409).json({ message: 'These dates overlap an existing booking' });
      }

      const totalAmount = nights * cottage.pricePerNight;

      const booking = await Booking.create({
        cottage: cottage._id,
        guestName,
        guestEmail,
        guestPhone,
        checkInDate,
        checkOutDate,
        checkInTime: checkInTime || cottage.checkInTime,
        checkOutTime: checkOutTime || cottage.checkOutTime,
        guests: guests || 2,
        nights,
        pricePerNight: cottage.pricePerNight,
        totalAmount,
        specialRequests,
        guestIdNumber: guestIdNumber?.trim() || undefined,
        guestIdDocument: guestIdDocumentUrl,
        guestIdDocumentName: guestIdDocumentName?.trim() || undefined,
        guestIdDocumentFileId: guestIdDocumentFileId || undefined,
        status: status || 'confirmed',
        paymentStatus: paymentStatus || 'unpaid',
        confirmationCode: generateConfirmationCode(),
      });

      await booking.populate('cottage', 'name slug');
      res.status(201).json(booking);
    } catch (e) {
      next(e);
    }
  }
);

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