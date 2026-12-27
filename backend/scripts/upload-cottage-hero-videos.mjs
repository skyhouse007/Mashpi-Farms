/**
 * Upload cottage hero `*-web.mp4` files to ImageKit (required for production — not in git).
 *
 *   cd backend && node scripts/upload-cottage-hero-videos.mjs
 */
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { isImageKitConfigured, uploadBuffer } from '../src/services/imagekit.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const videosDir = path.resolve(__dirname, '../../frontend/public/videos');

const HERO_WEB_MP4 = ['tejasvi-hero-web.mp4', 'mauna-hero-web.mp4', 'aranya-hero-web.mp4'];

async function main() {
  if (!isImageKitConfigured()) {
    console.error('ImageKit is not configured. Set IMAGEKIT_PRIVATE_KEY and IMAGEKIT_URL_ENDPOINT in backend/.env');
    process.exit(1);
  }

  const endpoint = process.env.IMAGEKIT_URL_ENDPOINT.replace(/\/$/, '');
  let ok = 0;

  for (const fileName of HERO_WEB_MP4) {
    const abs = path.join(videosDir, fileName);
    if (!fs.existsSync(abs)) {
      console.warn(`Skip (missing locally): ${fileName}`);
      continue;
    }
    const buffer = fs.readFileSync(abs);
    process.stdout.write(`${fileName} (${(buffer.length / 1024 / 1024).toFixed(1)} MB) … `);
    try {
      const result = await uploadBuffer({
        buffer,
        fileName,
        folder: 'site/videos',
        useUniqueFileName: false,
      });
      console.log(result.url);
      ok += 1;
    } catch (e) {
      console.log('FAILED:', e.message || e);
    }
  }

  console.log(`\nUploaded ${ok}/${HERO_WEB_MP4.length} cottage hero videos.`);
  console.log(`Playback URL pattern: ${endpoint}/mashpi/site/videos/aranya-hero-web.mp4?tr=orig`);
  if (ok === 0) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});