import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import cottageRoutes from './routes/cottages.js';
import farmRoutes from './routes/farm.js';
import bookingRoutes from './routes/bookings.js';
import paymentRoutes from './routes/payments.js';
import adminRoutes from './routes/admin.js';
import nearbyRoutes from './routes/nearby.js';
import placesRoutes from './routes/places.js';
import cronRoutes from './routes/cron.js';

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`CORS blocked origin: ${origin}`));
    },
    credentials: true,
  })
);

app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'mashpifarms-api' }));

app.use('/api/auth', authRoutes);
app.use('/api/cottages', cottageRoutes);
app.use('/api/farm', farmRoutes);
app.use('/api/nearby-places', nearbyRoutes);
app.use('/api/places', placesRoutes);
app.use('/api/cron', cronRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ message: err.message || 'Internal server error' });
});

async function start() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mashpifarms';
  if (process.env.RENDER && !process.env.MONGODB_URI) {
    console.error(
      'MONGODB_URI is missing. In Render → Environment, add your MongoDB Atlas connection string (not localhost).'
    );
    process.exit(1);
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log('MongoDB connected');
  app.listen(PORT, () => console.log(`API listening on ${PORT}`));
}

start().catch((e) => {
  console.error('Failed to start:', e);
  process.exit(1);
});