import { Router } from 'express';
import Farm from '../models/Farm.js';

const router = Router();

router.get('/', async (_req, res) => {
  let farm = await Farm.findOne().sort({ updatedAt: -1 });
  if (!farm) {
    return res.status(404).json({ message: 'Farm content not configured' });
  }
  res.json(farm);
});

export default router;