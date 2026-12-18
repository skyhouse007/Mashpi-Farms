/**
 * Drop large local video trees from dist when the live site uses ImageKit.
 * Run automatically after `vite build` on Render/Vercel when VITE_IMAGEKIT_URL_ENDPOINT is set.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distRoot = path.resolve(__dirname, '../dist');

const endpoint = process.env.VITE_IMAGEKIT_URL_ENDPOINT?.trim();
const force =
  process.env.VITE_USE_IMAGEKIT_CDN === 'true' ||
  process.env.PRUNE_DIST_MEDIA === 'true' ||
  process.env.RENDER === 'true';

if (!endpoint && !force) {
  console.log('[prune-dist] Skipped (no VITE_IMAGEKIT_URL_ENDPOINT / PRUNE_DIST_MEDIA / RENDER).');
  process.exit(0);
}

if (!fs.existsSync(distRoot)) {
  console.warn('[prune-dist] No dist/ folder — nothing to prune.');
  process.exit(0);
}

function rmDir(rel) {
  const abs = path.join(distRoot, rel);
  if (!fs.existsSync(abs)) return 0;
  fs.rmSync(abs, { recursive: true, force: true });
  return 1;
}

let removed = 0;
removed += rmDir('videos');
removed += rmDir('hero');

console.log(
  `[prune-dist] Removed local video folders from dist (${removed ? 'videos + hero' : 'already lean'}). Media served via ImageKit.`,
);