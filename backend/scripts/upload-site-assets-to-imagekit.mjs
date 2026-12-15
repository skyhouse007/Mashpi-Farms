/**
 * Upload frontend/public images + hero video to ImageKit under /mashpi/site/…
 * Requires IMAGEKIT_PRIVATE_KEY and IMAGEKIT_URL_ENDPOINT in backend/.env
 *
 *   cd backend && node scripts/upload-site-assets-to-imagekit.mjs
 */
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { isImageKitConfigured, uploadBuffer } from '../src/services/imagekit.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicRoot = path.resolve(__dirname, '../../frontend/public');

const SKIP_NAMES = new Set(['favicon.svg', 'Mashpi_Farms_Logo.pdf']);

const MEDIA_EXT = /\.(jpe?g|png|gif|webp|avif|mp4|mov|webm)$/i;

function collectFiles(dir, base = '') {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const ent of entries) {
    if (SKIP_NAMES.has(ent.name)) continue;
    const rel = base ? `${base}/${ent.name}` : ent.name;
    const abs = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      files.push(...collectFiles(abs, rel));
    } else if (MEDIA_EXT.test(ent.name)) {
      files.push({ rel: rel.replace(/\\/g, '/'), abs });
    }
  }
  return files;
}

async function main() {
  if (!isImageKitConfigured()) {
    console.error('ImageKit is not configured. Add IMAGEKIT_PRIVATE_KEY and IMAGEKIT_URL_ENDPOINT to backend/.env');
    process.exit(1);
  }

  const endpoint = process.env.IMAGEKIT_URL_ENDPOINT.replace(/\/$/, '');
  const files = collectFiles(publicRoot);
  console.log(`Uploading ${files.length} files to ImageKit…\n`);

  let ok = 0;
  for (const { rel, abs } of files) {
    const dirPart = path.posix.dirname(rel);
    const fileName = path.posix.basename(rel);
    const folder = dirPart === '.' ? 'site' : `site/${dirPart}`;
    const buffer = fs.readFileSync(abs);
    process.stdout.write(`${rel} … `);
    try {
      const result = await uploadBuffer({
        buffer,
        fileName,
        folder,
        useUniqueFileName: false,
      });
      console.log(result.url);
      ok += 1;
    } catch (e) {
      console.log('FAILED:', e.message || e);
    }
  }

  console.log(`\nDone: ${ok}/${files.length} uploaded.`);
  console.log(`Set in frontend/.env:\nVITE_IMAGEKIT_URL_ENDPOINT=${endpoint}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});