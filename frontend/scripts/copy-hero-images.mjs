/**
 * Copy WhatsApp hero images from Cursor attachments into public/hero/.
 * Run from frontend: node scripts/copy-hero-images.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const altAssets = path.resolve(
  process.env.USERPROFILE || '',
  '.cursor/projects/c-Users-akash-OneDrive-Desktop-Mashpifarms/assets'
);
const outDir = path.join(__dirname, '../public/hero');

function findAssetsDir() {
  if (fs.existsSync(altAssets)) return altAssets;
  return null;
}

const dir = findAssetsDir();
if (!dir) {
  console.error('Assets folder not found. Place photos manually in frontend/public/hero/ as slide-1.jpg … slide-4.jpg');
  process.exit(1);
}

const files = fs.readdirSync(dir).filter((f) => f.includes('WhatsApp_Image_2026-12-05'));
const order = ['10.30.26', '10.30.27', '10.30.29', '6.13.51'];
const picked = order.map((t) => files.find((f) => f.includes(t))).filter(Boolean);

if (picked.length < 4) {
  console.error('Expected 4 WhatsApp hero images in', dir, 'found', picked.length, files);
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });
picked.forEach((name, i) => {
  const dest = path.join(outDir, `slide-${i + 1}.jpg`);
  fs.copyFileSync(path.join(dir, name), dest);
  console.log('Copied', dest);
});