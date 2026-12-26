import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import Cottage from '../models/Cottage.js';
import Farm from '../models/Farm.js';
import HomePage from '../models/HomePage.js';
import { getHomePageDefaults } from '../data/homePageDefaults.js';
import Booking from '../models/Booking.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { nightsBetween, datesOverlap, generateConfirmationCode } from '../utils/booking.js';
import { allChecklistDone, buildBill, defaultStay } from '../utils/stayBill.js';
import { isImageKitConfigured, uploadDataUrl } from '../services/imagekit.js';
import { normalizeHeroVideoUrl, serializeCottage, serializeCottages } from '../utils/heroVideo.js';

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

  const existing = await Booking.findById(req.params.id);
  if (!existing) return res.status(404).json({ message: 'Not found' });

  if (updates.status === 'confirmed') {
    const conflicts = await Booking.find({
      _id: { $ne: existing._id },
      cottage: existing.cottage,
      status: 'confirmed',
    });
    const hasConflict = conflicts.some((b) =>
      datesOverlap(existing.checkInDate, existing.checkOutDate, b.checkInDate, b.checkOutDate)
    );
    if (hasConflict) {
      return res.status(409).json({ message: 'These dates overlap another confirmed stay' });
    }
  }

  const booking = await Booking.findByIdAndUpdate(req.params.id, updates, { new: true }).populate(
    'cottage',
    'name slug'
  );
  res.json(booking);
});

router.delete('/bookings/:id', async (req, res) => {
  const booking = await Booking.findByIdAndDelete(req.params.id);
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  res.json({ message: 'Booking deleted', id: booking._id });
});

router.get('/bookings/:id', async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate('cottage', 'name slug pricePerNight');
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  res.json(booking);
});

router.patch('/bookings/:id/stay', async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    if (!booking.stay) booking.stay = defaultStay();

    const { action, checkInChecklist, checkOutChecklist, order, orderIndex, paymentStatus } = req.body;

    if (checkInChecklist && typeof checkInChecklist === 'object') {
      booking.stay.checkInChecklist = {
        ...booking.stay.checkInChecklist.toObject?.() ?? booking.stay.checkInChecklist,
        ...checkInChecklist,
      };
      booking.markModified('stay.checkInChecklist');
    }

    if (checkOutChecklist && typeof checkOutChecklist === 'object') {
      booking.stay.checkOutChecklist = {
        ...booking.stay.checkOutChecklist.toObject?.() ?? booking.stay.checkOutChecklist,
        ...checkOutChecklist,
      };
      booking.markModified('stay.checkOutChecklist');
    }

    if (action === 'check_in') {
      if (booking.status === 'cancelled') {
        return res.status(400).json({ message: 'Cannot check in a cancelled booking' });
      }
      booking.stay.checkedInAt = booking.stay.checkedInAt || new Date();
      if (booking.status === 'pending' || booking.status === 'confirmed') {
        booking.status = 'confirmed';
      }
      booking.markModified('stay');
    }

    if (action === 'add_order') {
      if (!order?.description?.trim()) {
        return res.status(400).json({ message: 'Order description is required' });
      }
      const amount = Number(order.amount);
      if (!Number.isFinite(amount) || amount < 0) {
        return res.status(400).json({ message: 'Order amount must be zero or positive' });
      }
      const quantity = Math.max(1, parseInt(order.quantity || 1, 10));
      booking.stay.orders.push({
        description: String(order.description).trim(),
        amount,
        quantity,
        createdAt: new Date(),
      });
      booking.markModified('stay.orders');
    }

    if (action === 'remove_order') {
      const idx = parseInt(orderIndex, 10);
      if (!Number.isFinite(idx) || idx < 0 || idx >= booking.stay.orders.length) {
        return res.status(400).json({ message: 'Invalid order index' });
      }
      booking.stay.orders.splice(idx, 1);
      booking.markModified('stay.orders');
    }

    if (action === 'generate_bill') {
      booking.stay.bill = buildBill(booking);
      booking.markModified('stay.bill');
    }

    if (action === 'check_out') {
      if (!booking.stay.checkedInAt) {
        return res.status(400).json({ message: 'Record check-in before completing check-out' });
      }
      if (!allChecklistDone(booking.stay.checkOutChecklist)) {
        return res.status(400).json({ message: 'Complete the check-out checklist first' });
      }
      booking.stay.checkedOutAt = new Date();
      booking.stay.bill = booking.stay.bill?.generatedAt ? booking.stay.bill : buildBill(booking);
      booking.status = 'completed';
      booking.markModified('stay');
    }

    if (paymentStatus !== undefined) {
      const allowed = ['unpaid', 'processing', 'paid', 'refunded', 'failed'];
      if (!allowed.includes(paymentStatus)) {
        return res.status(400).json({ message: 'Invalid payment status' });
      }
      booking.paymentStatus = paymentStatus;
    }

    await booking.save();
    await booking.populate('cottage', 'name slug pricePerNight');
    res.json(booking);
  } catch (e) {
    next(e);
  }
});

router.get('/cottages', async (_req, res) => {
  const cottages = await Cottage.find().sort({ name: 1 });
  res.json(serializeCottages(cottages));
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
      if (!errors.isEmpty()) {
        const arr = errors.array();
        return res.status(400).json({
          message: arr.map((e) => `${e.path}: ${e.msg}`).join('. '),
          errors: arr,
        });
      }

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
  const body = { ...req.body };
  if (typeof body.heroVideo === 'string' && body.heroVideo.trim()) {
    body.heroVideo = normalizeHeroVideoUrl(body.heroVideo);
  }
  const cottage = await Cottage.findByIdAndUpdate(req.params.id, body, {
    new: true,
    runValidators: true,
  });
  if (!cottage) return res.status(404).json({ message: 'Not found' });
  res.json(serializeCottage(cottage));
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

router.get('/home', async (_req, res) => {
  let doc = await HomePage.findOne().sort({ updatedAt: -1 });
  if (!doc) doc = await HomePage.create(getHomePageDefaults());
  res.json(doc);
});

router.put('/home', async (req, res) => {
  const body = { ...req.body };
  delete body._id;
  delete body.__v;
  delete body.createdAt;
  delete body.updatedAt;

  if (Array.isArray(body.experiencesSlides)) {
    body.experiencesSlides = body.experiencesSlides.map((slide) => ({
      ...slide,
      video: typeof slide.video === 'string' ? normalizeHeroVideoUrl(slide.video) : slide.video,
    }));
  }
  if (Array.isArray(body.showcaseSlides)) {
    body.showcaseSlides = body.showcaseSlides.map((slide) => ({
      ...slide,
      video: typeof slide.video === 'string' ? normalizeHeroVideoUrl(slide.video) : slide.video,
    }));
  }
  if (typeof body.heroVideo === 'string' && body.heroVideo.trim()) {
    body.heroVideo = normalizeHeroVideoUrl(body.heroVideo);
  }

  let doc = await HomePage.findOne().sort({ updatedAt: -1 });
  if (!doc) doc = await HomePage.create(getHomePageDefaults());
  Object.assign(doc, body);
  await doc.save();
  res.json(doc);
});

export default router;