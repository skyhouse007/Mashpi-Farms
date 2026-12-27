/**
 * Upload home hero to ImageKit (paths match /hero/hero-fresh.* on the site).
 *   cd backend && node scripts/upload-home-hero-video.mjs
 */
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { isImageKitConfigured, uploadBuffer } from '../src/services/imagekit.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const heroDir = path.resolve(__dirname, '../../frontend/public/hero');

const FILES = ['hero-fresh-web.mp4', 'hero-fresh.mov'];

async function main() {
  if (!isImageKitConfigured()) {
    console.error('ImageKit is not configured. Set IMAGEKIT_* in backend/.env');
    process.exit(1);
  }

  const endpoint = process.env.IMAGEKIT_URL_ENDPOINT.replace(/\/$/, '');
  let ok = 0;

  for (const fileName of FILES) {
    const abs = path.join(heroDir, fileName);
    if (!fs.existsSync(abs)) {
      console.warn(`Skip (missing): ${abs}`);
      continue;
    }
    const buffer = fs.readFileSync(abs);
    process.stdout.write(`${fileName} (${(buffer.length / 1024 / 1024).toFixed(1)} MB) → site/hero … `);
    try {
      const result = await uploadBuffer({
        buffer,
        fileName,
        folder: 'site/hero',
        useUniqueFileName: false,
      });
      console.log('OK');
      console.log(`  ${result.url}`);
      ok += 1;
    } catch (e) {
      console.log('FAILED:', e.message || e);
    }
  }

  console.log(`\nUploaded ${ok}/${FILES.length}.`);
  console.log(`Playback: ${endpoint}/mashpi/site/hero/hero-fresh-web.mp4?tr=orig`);
  if (ok === 0) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});