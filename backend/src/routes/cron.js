import { Router } from 'express';
import { syncAllNearbyPlaces } from '../services/nearbyPlaces.js';

const router = Router();

router.post('/sync-nearby', async (req, res, next) => {
  try {
    const secret = process.env.CRON_SECRET;
    const provided =
      req.headers['x-cron-secret'] ||
      req.query.secret ||
      req.body?.secret;
    if (!secret || provided !== secret) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const result = await syncAllNearbyPlaces({ force: true });
    res.json({ ok: true, ...result });
  } catch (e) {
    next(e);
  }
});

export default router;