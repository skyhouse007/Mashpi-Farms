/**
 * Analyze public/images/mashpi/raw/ (recursive) and write adaptive grades to graded/.
 * Batched progress, paginated contact sheets, JPEG + PNG + WebP sources.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import {
  buildSitePathMap,
  categorizeRawRel,
  deriveParams,
  gradedRelFromRaw,
  round,
  runFfmpegGrade,
  runFfmpegThumb,
  slugAltFromRawRel,
  walkRawAssets,
  WEBP_Q,
  analyzeImage,
} from './mashpi-image-lib.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const MASHPI = join(__dirname, '..', 'public', 'images', 'mashpi');
const RAW_ROOT = join(MASHPI, 'raw');
const GRADED_ROOT = join(MASHPI, 'graded');
const AUDIT_ROOT = join(MASHPI, 'before_after');

const BATCH_LOG = 25;
const PAIRS_PER_SHEET = 14;
const SAVE_PAIR_ROWS = process.env.MASHPI_SAVE_PAIR_ROWS === '1';

async function makeContactRow(beforePath, afterPath, outPath, label) {
  const thumbW = 480;
  const before = await sharp(beforePath).resize(thumbW).jpeg({ quality: 85 }).toBuffer();
  const after = await sharp(afterPath).resize(thumbW).jpeg({ quality: 85 }).toBuffer();
  const meta = await sharp(before).metadata();
  const h = meta.height || 270;
  const pad = 8;
  const textH = 28;
  const canvasW = thumbW * 2 + pad * 3;
  const canvasH = h + pad * 2 + textH;
  const svg = `<svg width="${canvasW}" height="${textH}">
    <style>text { font: 14px sans-serif; fill: #222; }</style>
    <text x="0" y="18">${label} — raw | graded</text>
  </svg>`;
  await sharp({
    create: { width: canvasW, height: canvasH, channels: 3, background: '#f5f2eb' },
  })
    .composite([
      { input: Buffer.from(svg), top: 0, left: pad },
      { input: before, top: textH + pad, left: pad },
      { input: after, top: textH + pad, left: pad * 2 + thumbW },
    ])
    .webp({ quality: 82 })
    .toFile(outPath);
}

async function flushContactSheet(pairBuffers, pageIndex, cellW, cellH) {
  if (!pairBuffers.length) return;
  const cols = 2;
  const rows = Math.ceil(pairBuffers.length / cols);
  const sheetW = cols * cellW;
  const sheetH = rows * cellH;
  const composites = pairBuffers.map((input, i) => ({
    input,
    left: (i % cols) * cellW,
    top: Math.floor(i / cols) * cellH,
  }));
  const pad = String(pageIndex).padStart(2, '0');
  await sharp({
    create: { width: sheetW, height: sheetH, channels: 3, background: '#e8e4dc' },
  })
    .composite(composites)
    .webp({ quality: 85 })
    .toFile(join(AUDIT_ROOT, `_contact-sheet-${pad}.webp`));
}

async function main() {
  const siteMap = await buildSitePathMap(MASHPI);
  const rawFiles = (await walkRawAssets(RAW_ROOT)).sort();
  if (!rawFiles.length) throw new Error(`No raw assets in ${RAW_ROOT}`);

  await mkdir(GRADED_ROOT, { recursive: true });
  await mkdir(AUDIT_ROOT, { recursive: true });

  const report = [];
  let pairRowPaths = [];
  let pairBuffers = [];
  let cellW = 0;
  let cellH = 0;
  let sheetPage = 1;

  for (let i = 0; i < rawFiles.length; i++) {
    const rawRel = rawFiles[i];
    const rawAbs = join(RAW_ROOT, rawRel);
    const fileName = basename(rawRel);
    const gradedRel = gradedRelFromRaw(rawRel, siteMap);
    const gradedAbs = join(GRADED_ROOT, gradedRel);

    const metrics = await analyzeImage(rawAbs);
    const params = deriveParams(metrics, fileName, rawRel);

    runFfmpegGrade(rawAbs, gradedAbs, params.vf);

    const isGallery = rawRel.startsWith('gallery/');
    let thumbRel = null;
    if (isGallery) {
      const thumbName = `_thumbs/${basename(gradedRel)}`;
      thumbRel = gradedRel.replace(/[^/]+$/, thumbName);
      runFfmpegThumb(gradedAbs, join(GRADED_ROOT, thumbRel));
    }

    const entry = {
      raw: `raw/${rawRel}`,
      graded: `graded/${gradedRel}`,
      category: categorizeRawRel(rawRel),
      metrics: {
        meanLuminance: round(metrics.meanLuminance),
        p01: round(metrics.p01),
        p99: round(metrics.p99),
        rg: round(metrics.rg),
        rb: round(metrics.rb),
        gb: round(metrics.gb),
        meanSaturation: round(metrics.meanSaturation),
        width: metrics.width,
        height: metrics.height,
        aspectRatio: metrics.aspectRatio,
      },
      parameters: {
        maxWidth: params.maxWidth,
        ffmpeg_vf: params.vf,
        notes: params.notes,
        brightness: params.brightness,
        contrast: params.contrast,
        saturation: params.saturation,
        warmth: params.warmth,
        whiteAdj: params.whiteAdj,
        blackLift: params.blackLift,
      },
      thumb: thumbRel ? `graded/${thumbRel}` : null,
    };
    report.push(entry);

    const shortLabel = fileName.replace(/\.(webp|png|jpe?g)$/i, '').slice(0, 48);
    if (SAVE_PAIR_ROWS || rawFiles.length <= 60) {
      const contactName = gradedRel.replace(/[\\/]/g, '__');
      const contactPath = join(AUDIT_ROOT, contactName);
      await makeContactRow(rawAbs, gradedAbs, contactPath, shortLabel);
      pairRowPaths.push(contactPath);
    } else {
      const rowBuf = await (async () => {
        const tmp = join(AUDIT_ROOT, `_tmp-row-${i}.webp`);
        await makeContactRow(rawAbs, gradedAbs, tmp, shortLabel);
        const buf = await sharp(tmp).toBuffer();
        const { unlink } = await import('node:fs/promises');
        await unlink(tmp).catch(() => {});
        return buf;
      })();
      if (!cellW) {
        const meta = await sharp(rowBuf).metadata();
        cellW = meta.width;
        cellH = meta.height;
      }
      pairBuffers.push(rowBuf);
      if (pairBuffers.length >= PAIRS_PER_SHEET) {
        await flushContactSheet(pairBuffers, sheetPage++, cellW, cellH);
        pairBuffers = [];
      }
    }

    if ((i + 1) % BATCH_LOG === 0 || i === rawFiles.length - 1) {
      console.log(`Graded ${i + 1}/${rawFiles.length} — latest ${gradedRel}`);
    }
  }

  if (pairBuffers.length) {
    await flushContactSheet(pairBuffers, sheetPage++, cellW, cellH);
  }

  if (SAVE_PAIR_ROWS || rawFiles.length <= 60) {
    const sheetCols = 2;
    const sheetThumb = await sharp(pairRowPaths[0]).metadata();
    const cw = sheetThumb.width;
    const ch = sheetThumb.height;
    const rows = Math.ceil(pairRowPaths.length / sheetCols);
    const composites = pairRowPaths.map((p, idx) => ({
      input: p,
      left: (idx % sheetCols) * cw,
      top: Math.floor(idx / sheetCols) * ch,
    }));
    await sharp({
      create: { width: sheetCols * cw, height: rows * ch, channels: 3, background: '#e8e4dc' },
    })
      .composite(composites)
      .webp({ quality: 85 })
      .toFile(join(AUDIT_ROOT, '_contact-sheet-legacy.webp'));
  }

  const jsonPath = join(MASHPI, 'grading-report.json');
  const manifestPaths = report.map((r) => r.graded.replace(/^graded\//, ''));
  await writeFile(jsonPath, JSON.stringify({ generatedAt: new Date().toISOString(), files: report }, null, 2));
  await writeFile(join(MASHPI, 'graded-manifest.json'), JSON.stringify({ paths: manifestPaths }, null, 2));

  await writeGalleryCatalog(report, MASHPI);

  const md = [
    '# Mashpi raw → graded report',
    '',
    `Generated: ${new Date().toISOString()}`,
    '',
    `Processed **${report.length}** files from \`raw/\` (WebP, PNG, JPEG) → \`graded/\` (WebP q${WEBP_Q}).`,
    '',
    'Paginated contact sheets: `before_after/_contact-sheet-NN.webp` (14 pairs per page).',
    '',
    ...report.slice(0, 50).flatMap((r) => formatMdRow(r)),
    report.length > 50 ? `\n_…and ${report.length - 50} more entries in grading-report.json_\n` : '',
  ].join('\n');
  await writeFile(join(MASHPI, 'grading-report.md'), md);

  console.log(`Done: ${report.length} graded. Reports in public/images/mashpi/`);
}

function formatMdRow(r) {
  return [
    `## ${r.graded}`,
    '',
    `- Category: ${r.category}`,
    `- Raw: \`${r.raw}\``,
    `- Mean luminance: ${r.metrics.meanLuminance}, p01: ${r.metrics.p01}, p99: ${r.metrics.p99}`,
    `- Channel ratios R/G: ${r.metrics.rg}, R/B: ${r.metrics.rb}, G/B: ${r.metrics.gb}`,
    `- Mean saturation: ${r.metrics.meanSaturation}`,
    `- Notes: ${r.parameters.notes.join(', ') || 'base'}`,
    '',
  ];
}

async function writeGalleryCatalog(report, mashpiRoot) {
  let inventory = { files: [] };
  try {
    inventory = JSON.parse(await readFile(join(mashpiRoot, 'inventory-report.json'), 'utf8'));
  } catch {
    /* optional */
  }
  const flagMap = new Map();
  for (const f of inventory.files || []) {
    if (f.flags?.length) flagMap.set(f.raw.replace(/^raw\//, ''), f.flags);
  }

  const items = report.map((r) => {
    const rawRel = r.raw.replace(/^raw\//, '');
    const siteRel = r.graded.replace(/^graded\//, '');
    const flags = flagMap.get(rawRel) || [];
    const gradedPath = `/images/mashpi/graded/${siteRel}`;
    return {
      category: r.category,
      src: gradedPath,
      thumbSrc: r.thumb ? `/images/mashpi/${r.thumb.replace(/^graded\//, 'graded/')}` : gradedPath,
      alt: slugAltFromRawRel(rawRel),
      width: r.metrics.width,
      height: r.metrics.height,
      aspectRatio: r.metrics.aspectRatio,
      flagged: flags.length > 0,
      flags,
    };
  });

  await writeFile(
    join(mashpiRoot, 'gallery-catalog.json'),
    JSON.stringify({ generatedAt: new Date().toISOString(), items }, null, 2),
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});