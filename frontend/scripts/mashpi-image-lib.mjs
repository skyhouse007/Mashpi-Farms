/**
 * Shared Mashpi image analysis, grading params, and filesystem walks.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { basename, dirname, join, relative, sep } from 'node:path';
import sharp from 'sharp';

export const HERO_MAX = 1920;
export const CARD_MAX = 1200;
export const THUMB_MAX = 800;
export const WEBP_Q = 89;

const RAW_EXT = /\.(webp|png|jpe?g)$/i;

export const HERO_NAMES = new Set([
  'hero-archway.webp',
  'pergola-canopy.webp',
  'pool-hero-mural.webp',
  'poultry-flock-hero.webp',
  'grove-palm-path.webp',
  'sanctuary-buddha-hero.webp',
  'farm-ducks-walk.webp',
  'pond-ducks-bokeh-hero.png',
  'pond-ducks-bokeh-hero.webp',
  'bonfire-hero.png',
  'bonfire-hero.webp',
]);

export function isRawAsset(name) {
  return RAW_EXT.test(name);
}

export async function walkRawAssets(dir, base = dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const out = [];
  for (const e of entries) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === '_thumbs') continue;
      out.push(...(await walkRawAssets(p, base)));
    } else if (isRawAsset(e.name)) out.push(relative(base, p).split(sep).join('/'));
  }
  return out;
}

export async function walkWebp(dir, base = dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const out = [];
  for (const e of entries) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walkWebp(p, base)));
    else if (e.name.toLowerCase().endsWith('.webp')) out.push(relative(base, p).split(sep).join('/'));
  }
  return out;
}

export async function buildSitePathMap(mashpiRoot) {
  const all = await walkWebp(mashpiRoot);
  const map = new Map();
  for (const rel of all) {
    if (rel.startsWith('raw/') || rel.startsWith('graded/') || rel.startsWith('before_after/')) continue;
    const name = basename(rel);
    if (!map.has(name)) map.set(name, rel);
  }
  return map;
}

export function gradedRelFromRaw(rawRel, siteMap) {
  if (/\.(png|jpe?g)$/i.test(rawRel)) {
    return rawRel.replace(/\.(png|jpe?g)$/i, '.webp');
  }
  const name = basename(rawRel);
  return siteMap.get(name) ?? name;
}

/** Average hash (64-bit as hex) for near-duplicate detection. */
export async function averageHash(absPath) {
  const { data, info } = await sharp(absPath)
    .greyscale()
    .resize(8, 8, { fit: 'fill' })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const n = data.length;
  let sum = 0;
  for (let i = 0; i < n; i++) sum += data[i];
  const avg = sum / n;
  let bits = '';
  for (let i = 0; i < n; i++) bits += data[i] >= avg ? '1' : '0';
  let hex = '';
  for (let i = 0; i < bits.length; i += 4) {
    hex += parseInt(bits.slice(i, i + 4), 2).toString(16);
  }
  return hex;
}

export function hammingHex(a, b) {
  if (a.length !== b.length) return 99;
  let d = 0;
  for (let i = 0; i < a.length; i++) {
    const x = parseInt(a[i], 16) ^ parseInt(b[i], 16);
    d += (x & 1) + ((x >> 1) & 1) + ((x >> 2) & 1) + ((x >> 3) & 1);
  }
  return d;
}

/** Laplacian variance on a downscaled grey image — lower = blurrier. */
export async function blurScore(absPath) {
  const { data, info } = await sharp(absPath)
    .greyscale()
    .resize(640, 360, { fit: 'inside', withoutEnlargement: true })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;
  const idx = (x, y) => y * w + x;
  const lap = [];
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const c = data[idx(x, y)];
      const v =
        -data[idx(x - 1, y)] -
        data[idx(x + 1, y)] -
        data[idx(x, y - 1)] -
        data[idx(x, y + 1)] +
        4 * c;
      lap.push(v);
    }
  }
  const mean = lap.reduce((a, b) => a + b, 0) / lap.length;
  const variance = lap.reduce((a, b) => a + (b - mean) ** 2, 0) / lap.length;
  return variance;
}

export async function analyzeImage(absPath, { maxAnalysisDim = 1920 } = {}) {
  let pipe = sharp(absPath).ensureAlpha();
  if (maxAnalysisDim > 0) {
    pipe = pipe.resize(maxAnalysisDim, maxAnalysisDim, { fit: 'inside', withoutEnlargement: true });
  }
  const { data, info } = await pipe.raw().toBuffer({ resolveWithObject: true });
  const n = info.width * info.height;
  const lum = new Float32Array(n);
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let satSum = 0;
  for (let i = 0, px = 0; i < data.length; i += info.channels, px++) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    lum[px] = l;
    rSum += r;
    gSum += g;
    bSum += b;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    satSum += max === 0 ? 0 : (max - min) / max;
  }
  const sorted = Array.from(lum).sort((a, b) => a - b);
  const pct = (p) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.floor((p / 100) * (sorted.length - 1))))];
  const meanLum = lum.reduce((a, b) => a + b, 0) / n;
  const meanR = rSum / n;
  const meanG = gSum / n;
  const meanB = bSum / n;
  const meta = await sharp(absPath).metadata();
  const fullW = meta.width || info.width;
  const fullH = meta.height || info.height;
  const aspect = fullW / fullH;
  return {
    width: fullW,
    height: fullH,
    aspectRatio: Math.round(aspect * 1000) / 1000,
    meanLuminance: meanLum,
    p01: pct(1),
    p99: pct(99),
    meanR,
    meanG,
    meanB,
    rg: meanR / (meanG || 1),
    rb: meanR / (meanB || 1),
    gb: meanG / (meanB || 1),
    meanSaturation: satSum / n,
  };
}

export function categorizeRawRel(rawRel) {
  const lower = rawRel.toLowerCase();
  const top = lower.split('/')[0];
  if (top === 'bonfire') return 'bonfire';
  if (top === 'pond') return 'pond';
  if (top === 'gallery') return 'gallery';
  if (/pool/.test(lower)) return 'pool';
  if (/garden|sanctuary|cottage-shaded|buddha/.test(lower)) return 'gardens';
  if (/farm/.test(lower)) return 'farm';
  if (/grove/.test(lower)) return 'grove';
  if (/poultry|duck|rooster|silver|flock/.test(lower)) return 'farm';
  if (/hero|archway/.test(lower)) return 'hero';
  if (/cottage|facade|walkway|pergola|lawn|grounds|botanical|blossom/.test(lower)) return 'accommodations';
  return 'gallery';
}

export function maxWidthFor(rawRel, fileName, metrics) {
  const cat = categorizeRawRel(rawRel);
  if (HERO_NAMES.has(fileName) || metrics.width >= 1600 || cat === 'hero' || cat === 'gallery') {
    return HERO_MAX;
  }
  if (cat === 'gallery' && metrics.aspectRatio >= 1.4) return HERO_MAX;
  return CARD_MAX;
}

export function deriveParams(metrics, fileName, rawRel, maxWidthOverride) {
  const maxWidth = maxWidthOverride ?? maxWidthFor(rawRel, fileName, metrics);

  let whiteAdj = 1.0;
  let blackLift = 0;
  let brightness = -0.02;
  let contrast = 1.08;
  let saturation = 1.1;
  let warmth = 0;
  let unsharp = '5:5:0.55:3:3:0.0';
  const notes = [];

  if (metrics.p99 > 245) {
    whiteAdj = 0.92;
    brightness -= 0.03;
    contrast += 0.04;
    notes.push('highlight_recovery');
  }
  if (metrics.p99 > 240 && /duck|waterfall|pond-|sheep|wool|pool|tile|feather/i.test(fileName)) {
    whiteAdj = Math.min(whiteAdj, 0.88);
    brightness -= 0.02;
    notes.push('bright_subject_highlight_cap');
  }
  if (metrics.p99 > 235 && /bonfire|firepit/i.test(fileName)) {
    whiteAdj = Math.min(whiteAdj, 0.84);
    brightness -= 0.03;
    contrast += 0.02;
    saturation -= 0.03;
    notes.push('bonfire_core_highlight_cap');
  }
  const isNightFire = /bonfire|firepit/i.test(fileName) && metrics.meanLuminance < 55;
  if (metrics.p01 < 12) {
    blackLift = isNightFire ? 0.045 : 0.06;
    brightness += isNightFire ? 0.03 : 0.04;
    contrast -= isNightFire ? 0.03 : 0.04;
    notes.push(isNightFire ? 'night_shadow_lift' : 'shadow_lift');
  }
  if (metrics.gb > 1.06 && metrics.meanB > metrics.meanR) {
    warmth = 0.04;
    saturation -= 0.04;
    notes.push('cool_glare_warmth');
  }
  if (metrics.rg > 1.08 && metrics.meanSaturation > 0.35) {
    saturation -= 0.05;
    notes.push('warm_sat_trim');
  }
  if (metrics.meanSaturation < 0.18) {
    saturation += 0.06;
    notes.push('sat_boost');
  }
  if (fileName.includes('bokeh') || fileName.includes('blossoms')) {
    unsharp = '3:3:0.35:3:3:0.0';
    notes.push('soft_bokeh_less_sharpen');
  }
  if (/dji|aerial|gallery/i.test(rawRel) && metrics.meanSaturation > 0.25) {
    saturation -= 0.02;
    warmth = Math.max(warmth, 0.02);
    notes.push('aerial_sat_balance');
  }

  const rMid = (0.5 + warmth * 0.02).toFixed(3);
  const gMid = '0.50';
  const bMid = (0.5 - warmth * 0.02).toFixed(3);
  const rHi = whiteAdj.toFixed(3);
  const gHi = (whiteAdj - 0.01).toFixed(3);
  const bHi = (whiteAdj - 0.03).toFixed(3);
  const rLo = (0 + blackLift * 0.3).toFixed(3);
  const gLo = (0 + blackLift * 0.25).toFixed(3);
  const bLo = (0 + blackLift * 0.2).toFixed(3);

  const curves = `curves=r='0/${rLo} 0.5/${rMid} 1/${rHi}':g='0/${gLo} 0.5/${gMid} 1/${gHi}':b='0/${bLo} 0.5/${bMid} 1/${bHi}'`;
  const eq = `eq=contrast=${contrast.toFixed(2)}:brightness=${brightness.toFixed(2)}:saturation=${saturation.toFixed(2)}`;
  const us = `unsharp=${unsharp}`;
  const vf = `${curves},${eq},${us},scale='min(${maxWidth}\\,iw)':-2`;

  return { maxWidth, vf, notes, curves, eq, us, brightness, contrast, saturation, warmth, whiteAdj, blackLift };
}

export function runFfmpegGrade(inPath, outPath, vf) {
  mkdirSync(dirname(outPath), { recursive: true });
  execFileSync(
    'ffmpeg',
    ['-y', '-hide_banner', '-loglevel', 'error', '-i', inPath, '-vf', vf, '-c:v', 'libwebp', '-quality', String(WEBP_Q), outPath],
    { stdio: 'pipe' },
  );
}

export function runFfmpegThumb(inPath, outPath) {
  mkdirSync(dirname(outPath), { recursive: true });
  const vf = `scale='min(${THUMB_MAX}\\,iw)':-2`;
  execFileSync(
    'ffmpeg',
    ['-y', '-hide_banner', '-loglevel', 'error', '-i', inPath, '-vf', vf, '-c:v', 'libwebp', '-quality', String(WEBP_Q), outPath],
    { stdio: 'pipe' },
  );
}

export function round(n) {
  return Math.round(n * 1000) / 1000;
}

export function slugAltFromRawRel(rawRel) {
  const name = basename(rawRel).replace(/\.[^.]+$/, '');
  if (/dji|photo_/i.test(name)) {
    return 'Aerial view of Mashpi Farms resort and estate';
  }
  const words = name.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  return `${words} at Mashpi Farms`;
}