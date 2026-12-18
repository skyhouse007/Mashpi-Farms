import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import Cottage from '../models/Cottage.js';
import Booking from '../models/Booking.js';
import { nightsBetween, datesOverlap, generateConfirmationCode } from '../utils/booking.js';

const router = Router();

router.post(
  '/',
  body('cottageSlug').notEmpty(),
  body('guestName').trim().notEmpty(),
  body('guestEmail').isEmail(),
  body('checkInDate').isISO8601(),
  body('checkOutDate').isISO8601(),
  body('guests').optional().isInt({ min: 1 }),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const {
        cottageSlug,
        guestName,
        guestEmail,
        guestPhone,
        checkInDate,
        checkOutDate,
        checkInTime,
        checkOutTime,
        guests,
        specialRequests,
      } = req.body;

      const cottage = await Cottage.findOne({ slug: cottageSlug, isActive: true });
      if (!cottage) return res.status(404).json({ message: 'Cottage not found' });

      const nights = nightsBetween(checkInDate, checkOutDate);
      if (nights < 1) {
        return res.status(400).json({ message: 'Check-out must be after check-in' });
      }
      if (guests && guests > cottage.maxGuests) {
        return res.status(400).json({ message: `Maximum ${cottage.maxGuests} guests` });
      }

      const confirmedStays = await Booking.find({
        cottage: cottage._id,
        status: 'confirmed',
      });

      const hasConflict = confirmedStays.some((b) =>
        datesOverlap(checkInDate, checkOutDate, b.checkInDate, b.checkOutDate)
      );
      if (hasConflict) {
        return res.status(409).json({ message: 'Selected dates are not available' });
      }

      const totalAmount = nights * cottage.pricePerNight;

      const booking = await Booking.create({
        cottage: cottage._id,
        guestName,
        guestEmail: String(guestEmail).trim().toLowerCase(),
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
        status: 'pending',
        paymentStatus: 'unpaid',
        confirmationCode: generateConfirmationCode(),
      });

      await booking.populate('cottage', 'name slug');

      res.status(201).json(booking);
    } catch (e) {
      next(e);
    }
  }
);

router.get('/:confirmationCode', async (req, res) => {
  const booking = await Booking.findOne({ confirmationCode: req.params.confirmationCode }).populate(
    'cottage',
    'name slug heroImage'
  );
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  res.json(booking);
});

export default router;