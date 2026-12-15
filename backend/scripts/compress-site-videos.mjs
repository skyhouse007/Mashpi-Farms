/**
 * Creates *-web.mp4 siblings for site MOVs (max width 1280, no audio, faststart).
 * Usage: node scripts/compress-site-videos.mjs [--upload]
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '../..');
const publicDir = path.join(root, 'frontend/public');

const FFMPEG =
  process.env.FFMPEG_PATH ||
  'C:\\Users\\akash\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-9.1-full_build\\bin\\ffmpeg.exe';

const SCALE = "scale='min(1280,iw)':-2:flags=lanczos";

function findMovs(dir) {
  const out = [];
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      if (name === 'node_modules') continue;
      out.push(...findMovs(full));
      continue;
    }
    if (!/\.mov$/i.test(name)) continue;
    if (/-web\.mov$/i.test(name)) continue;
    const webMp4 = full.replace(/\.mov$/i, '-web.mp4');
    out.push({ mov: full, webMp4 });
  }
  return out;
}

function runFfmpeg(input, output) {
  return new Promise((resolve, reject) => {
    const args = [
      '-y',
      '-i',
      input,
      '-an',
      '-vf',
      SCALE,
      '-c:v',
      'libx264',
      '-preset',
      'medium',
      '-crf',
      '27',
      '-movflags',
      '+faststart',
      output,
    ];
    const proc = spawn(FFMPEG, args, { stdio: 'inherit' });
    proc.on('error', reject);
    proc.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exit ${code}`))));
  });
}

async function main() {
  if (!fs.existsSync(FFMPEG)) {
    console.error('ffmpeg not found at', FFMPEG);
    process.exit(1);
  }
  const pairs = findMovs(publicDir);
  console.log(`Found ${pairs.length} MOV(s) to compress`);
  for (const { mov, webMp4 } of pairs) {
    const inMb = (fs.statSync(mov).size / 1024 / 1024).toFixed(1);
    if (fs.existsSync(webMp4)) {
      const outMb = (fs.statSync(webMp4).size / 1024 / 1024).toFixed(1);
      console.log(`skip (exists) ${path.relative(publicDir, webMp4)} (${outMb} MB, source ${inMb} MB)`);
      continue;
    }
    console.log(`\nencoding ${path.relative(publicDir, mov)} (${inMb} MB)…`);
    await runFfmpeg(mov, webMp4);
    const outMb = (fs.statSync(webMp4).size / 1024 / 1024).toFixed(1);
    console.log(`→ ${path.relative(publicDir, webMp4)} (${outMb} MB)`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});