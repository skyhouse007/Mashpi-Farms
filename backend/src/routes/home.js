import { Router } from 'express';
import HomePage from '../models/HomePage.js';
import { getHomePageDefaults } from '../data/homePageDefaults.js';

const router = Router();

async function ensureHomePage() {
  let doc = await HomePage.findOne().sort({ updatedAt: -1 });
  if (!doc) {
    doc = await HomePage.create(getHomePageDefaults());
  }
  return doc;
}

router.get('/', async (_req, res) => {
  try {
    res.json(await ensureHomePage());
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Could not load home page content' });
  }
});

export default router;