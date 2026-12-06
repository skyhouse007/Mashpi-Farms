import { Router } from 'express';
import Stripe from 'stripe';
import Booking from '../models/Booking.js';

const router = Router();

function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || key.includes('your_key')) return null;
  return new Stripe(key);
}

router.post('/create-checkout-session', async (req, res) => {
  const stripe = getStripe();
  const { bookingId } = req.body;
  if (!bookingId) return res.status(400).json({ message: 'bookingId required' });

  const booking = await Booking.findById(bookingId).populate('cottage', 'name slug');
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  if (booking.paymentStatus === 'paid') {
    return res.status(400).json({ message: 'Already paid' });
  }

  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const amountPaise = Math.round(booking.totalAmount * 100);

  if (!stripe) {
    booking.paymentStatus = 'paid';
    booking.status = 'confirmed';
    await booking.save();
    return res.json({
      demoMode: true,
      url: `${clientUrl}/booking/success?code=${booking.confirmationCode}`,
      booking,
    });
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    customer_email: booking.guestEmail,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: 'inr',
          unit_amount: amountPaise,
          product_data: {
            name: `${booking.cottage.name} — ${booking.nights} night(s)`,
            description: `Check-in ${new Date(booking.checkInDate).toLocaleDateString()} · Mashpi Farms`,
          },
        },
      },
    ],
    metadata: { bookingId: booking._id.toString() },
    success_url: `${clientUrl}/booking/success?session_id={CHECKOUT_SESSION_ID}&code=${booking.confirmationCode}`,
    cancel_url: `${clientUrl}/booking/cancel?code=${booking.confirmationCode}`,
  });

  booking.stripeSessionId = session.id;
  booking.paymentStatus = 'processing';
  await booking.save();

  res.json({ url: session.url, sessionId: session.id });
});

router.post('/webhook', async (req, res) => {
  const stripe = getStripe();
  if (!stripe) return res.json({ received: true });

  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET || ''
    );
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const bookingId = session.metadata?.bookingId;
    if (bookingId) {
      await Booking.findByIdAndUpdate(bookingId, {
        paymentStatus: 'paid',
        status: 'confirmed',
        stripePaymentIntentId: session.payment_intent,
      });
    }
  }

  res.json({ received: true });
});

export default router;