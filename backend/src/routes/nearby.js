import { Router } from 'express';
import NearbyPlaceCache from '../models/NearbyPlaceCache.js';
import NearbyDiscoverCache from '../models/NearbyDiscoverCache.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import {
  buildDiscoverResponse,
  buildNearbyResponse,
  syncAllNearbyPlaces,
} from '../services/nearbyPlaces.js';
import { fetchPlacePhotoStream } from '../services/googlePlaces.js';

const router = Router();

router.get('/discover', async (req, res, next) => {
  try {
    const refresh = req.query.refresh === '1' || req.query.refresh === 'true';
    const payload = await buildDiscoverResponse(req, { refresh });
    res.json(payload);
  } catch (e) {
    next(e);
  }
});

router.get('/discover/:index/photo', async (req, res, next) => {
  try {
    const index = Number(req.params.index);
    const doc = await NearbyDiscoverCache.findOne({ slug: 'default' });
    const photoName = doc?.items?.[index]?.photoName;
    if (!photoName) {
      return res.status(404).json({ message: 'No photo' });
    }
    const upstream = await fetchPlacePhotoStream(photoName);
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    const buf = Buffer.from(await upstream.arrayBuffer());
    res.send(buf);
  } catch (e) {
    next(e);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const refresh = req.query.refresh === '1' || req.query.refresh === 'true';
    const payload = await buildNearbyResponse(req, { refresh });
    res.json(payload);
  } catch (e) {
    next(e);
  }
});

router.get('/:placeKey/photo', async (req, res, next) => {
  try {
    const cached = await NearbyPlaceCache.findOne({ placeKey: req.params.placeKey });
    if (!cached?.photoName) {
      return res.status(404).json({ message: 'No Google photo for this place' });
    }
    const upstream = await fetchPlacePhotoStream(cached.photoName);
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    const buf = Buffer.from(await upstream.arrayBuffer());
    res.send(buf);
  } catch (e) {
    next(e);
  }
});

router.post('/sync', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const result = await syncAllNearbyPlaces({ force: true });
    const payload = await buildNearbyResponse(req);
    res.json({ ...result, ...payload });
  } catch (e) {
    next(e);
  }
});

export default router;