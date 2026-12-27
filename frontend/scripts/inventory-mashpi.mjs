/**
 * Step 1: inventory + triage for all public/images/mashpi/raw/** images.
 * (Node + sharp — no Python required.)
 */
import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  analyzeImage,
  averageHash,
  blurScore,
  categorizeRawRel,
  hammingHex,
  round,
  walkRawAssets,
} from './mashpi-image-lib.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const MASHPI = join(__dirname, '..', 'public', 'images', 'mashpi');
const RAW_ROOT = join(MASHPI, 'raw');

const BLUR_THRESHOLD = 45;
const NEAR_BLACK_MEAN = 12;
const NEAR_BLACK_P99 = 35;
const CLIP_LOW_P01 = 4;
const CLIP_HIGH_P99 = 252;
const DUP_HAMMING = 6;

async function main() {
  const rawFiles = (await walkRawAssets(RAW_ROOT)).sort();
  console.log(`Inventory: ${rawFiles.length} files under raw/`);

  const entries = [];
  const hashBuckets = new Map();
  const flags = [];
  const batchSize = 25;

  for (let i = 0; i < rawFiles.length; i++) {
    const rawRel = rawFiles[i];
    const abs = join(RAW_ROOT, rawRel);
    if ((i + 1) % batchSize === 0 || i === rawFiles.length - 1) {
      console.log(`  analyzed ${i + 1}/${rawFiles.length}`);
    }

    const [metrics, blur, ahash] = await Promise.all([
      analyzeImage(abs, { maxAnalysisDim: 1280 }),
      blurScore(abs),
      averageHash(abs),
    ]);

    const itemFlags = [];
    if (blur < BLUR_THRESHOLD) itemFlags.push('severe_blur');
    if (metrics.meanLuminance < NEAR_BLACK_MEAN && metrics.p99 < NEAR_BLACK_P99) itemFlags.push('near_black');
    if (metrics.p01 < CLIP_LOW_P01 && metrics.p99 > CLIP_HIGH_P99) itemFlags.push('extreme_contrast_clip');
    if (metrics.p99 > 252 && metrics.meanLuminance > 120) itemFlags.push('highlight_clip_suspect');

    if (!hashBuckets.has(ahash)) hashBuckets.set(ahash, []);
    const bucket = hashBuckets.get(ahash);
    for (const prev of bucket) {
      if (hammingHex(ahash, prev.ahash) <= DUP_HAMMING) {
        itemFlags.push(`duplicate_of:${prev.rawRel}`);
        break;
      }
    }
    bucket.push({ rawRel, ahash });

    if (itemFlags.length) {
      flags.push({ raw: `raw/${rawRel}`, flags: itemFlags, blur: round(blur), ...summarize(metrics) });
    }

    entries.push({
      raw: `raw/${rawRel}`,
      category: categorizeRawRel(rawRel),
      resolution: `${metrics.width}x${metrics.height}`,
      aspectRatio: metrics.aspectRatio,
      blurVariance: round(blur),
      meanLuminance: round(metrics.meanLuminance),
      p01: round(metrics.p01),
      p99: round(metrics.p99),
      rg: round(metrics.rg),
      rb: round(metrics.rb),
      gb: round(metrics.gb),
      meanSaturation: round(metrics.meanSaturation),
      ahash,
      flags: itemFlags,
    });
  }

  const jsonPath = join(MASHPI, 'inventory-report.json');
  await writeFile(jsonPath, JSON.stringify({ generatedAt: new Date().toISOString(), count: entries.length, files: entries }, null, 2));

  const md = [
    '# Mashpi image review flags',
    '',
    `Generated: ${new Date().toISOString()}`,
    '',
    `Scanned **${entries.length}** files under \`raw/\`. Nothing was deleted or modified.`,
    '',
    'Thresholds: blur variance < ' + BLUR_THRESHOLD + ', near-black mean/p99, extreme p01/p99, duplicate aHash hamming ≤ ' + DUP_HAMMING + '.',
    '',
    flags.length ? '## Flagged files' : '## No automatic flags',
    '',
    ...flags.flatMap((f) => [
      `### \`${f.raw}\``,
      '',
      `- Flags: **${f.flags.join('**, **')}**`,
      `- Blur variance: ${f.blur}, mean lum: ${f.meanLuminance}, p01/p99: ${f.p01} / ${f.p99}`,
      '',
    ]),
  ].join('\n');
  await writeFile(join(MASHPI, 'review-flags.md'), md);

  console.log(`Wrote ${jsonPath} and review-flags.md (${flags.length} flagged).`);
}

function summarize(metrics) {
  return {
    meanLuminance: round(metrics.meanLuminance),
    p01: round(metrics.p01),
    p99: round(metrics.p99),
  };
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});