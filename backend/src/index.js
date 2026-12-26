import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import cottageRoutes from './routes/cottages.js';
import farmRoutes from './routes/farm.js';
import homeRoutes from './routes/home.js';
import bookingRoutes from './routes/bookings.js';
import paymentRoutes from './routes/payments.js';
import adminRoutes from './routes/admin.js';
import adminUploadRoutes from './routes/uploads.js';
import nearbyRoutes from './routes/nearby.js';
import placesRoutes from './routes/places.js';
import cronRoutes from './routes/cron.js';

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);

function isAllowedCorsOrigin(origin) {
  if (!origin) return true;
  const normalized = origin.replace(/\/$/, '');
  if (allowedOrigins.includes(normalized)) return true;

  if (process.env.NODE_ENV !== 'production') {
    try {
      const { hostname } = new URL(normalized);
      if (hostname === 'localhost' || hostname === '127.0.0.1') return true;
    } catch {
      /* ignore */
    }
  }

  try {
    const { hostname, protocol } = new URL(normalized);
    for (const entry of allowedOrigins) {
      if (!entry.includes('*')) continue;
      const [entryProtocol, rest] = entry.split('://');
      if (!rest) continue;
      if (entryProtocol !== protocol) continue;
      const pattern = rest.replace(/\/$/, '');
      if (pattern.startsWith('*.')) {
        const suffix = pattern.slice(1);
        if (hostname === suffix.slice(1) || hostname.endsWith(suffix)) return true;
      }
    }
  } catch {
    return false;
  }

  return false;
}

app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedCorsOrigin(origin)) {
        callback(null, true);
        return;
      }
      if (origin && process.env.NODE_ENV !== 'test') {
        console.warn(`CORS blocked origin: ${origin}. Add it to CLIENT_URL on Render.`);
      }
      callback(null, false);
    },
    credentials: true,
  })
);

app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));
app.use(express.json({ limit: '5mb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'mashpifarms-api' }));

app.use('/api/auth', authRoutes);
app.use('/api/cottages', cottageRoutes);
app.use('/api/farm', farmRoutes);
app.use('/api/home', homeRoutes);
app.use('/api/nearby-places', nearbyRoutes);
app.use('/api/places', placesRoutes);
app.use('/api/cron', cronRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin/upload', adminUploadRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ message: err.message || 'Internal server error' });
});

/** @type {import('http').Server | undefined} */
let httpServer;

async function shutdown(signal) {
  if (signal) console.log(`${signal}: shutting down…`);
  await new Promise((resolve) => {
    if (!httpServer) {
      resolve();
      return;
    }
    httpServer.close(() => resolve());
  });
  await mongoose.connection.close(false).catch(() => {});
}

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
  httpServer = app.listen(PORT, () => console.log(`API listening on ${PORT}`));
  httpServer.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use. Stop the other process or set PORT.`);
    } else {
      console.error(err);
    }
    process.exit(1);
  });
}

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.once(signal, () => {
    shutdown(signal)
      .then(() => process.exit(0))
      .catch((e) => {
        console.error(e);
        process.exit(1);
      });
  });
}

start().catch((e) => {
  console.error('Failed to start:', e);
  process.exit(1);
});