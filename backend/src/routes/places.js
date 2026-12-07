import { Router } from 'express';
import { FARM_COORDS } from '../data/nearbyPlacesConfig.js';
import { autocompletePlaceInput } from '../services/googlePlaces.js';

const router = Router();

router.get('/autocomplete', async (req, res) => {
  try {
    const input = String(req.query.input || '');
    const suggestions = await autocompletePlaceInput(input);
    res.json({ suggestions, configured: true });
  } catch (e) {
    if (e.message?.includes('is not set')) {
      return res.json({ suggestions: [], configured: false });
    }
    console.error('places autocomplete', e.message);
    res.status(502).json({ message: 'Place search is temporarily unavailable.', suggestions: [] });
  }
});

router.get('/directions-to-farm', (req, res) => {
  const placeId = String(req.query.placeId || '').trim();
  if (!placeId) {
    return res.status(400).json({ message: 'placeId required' });
  }
  const params = new URLSearchParams({
    api: '1',
    origin: `place_id:${placeId}`,
    destination: `${FARM_COORDS.lat},${FARM_COORDS.lng}`,
    travelmode: 'driving',
  });
  res.json({ url: `https://www.google.com/maps/dir/?${params.toString()}` });
});

export default router;