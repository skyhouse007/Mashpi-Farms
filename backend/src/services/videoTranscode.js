import { spawn } from 'node:child_process';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

function scaleFilter(maxWidth) {
  return `scale='min(${maxWidth},iw)':-2:flags=lanczos`;
}

function ffmpegBin() {
  return process.env.FFMPEG_PATH || 'ffmpeg';
}

function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    const bin = ffmpegBin();
    const proc = spawn(bin, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let err = '';
    proc.stderr?.on('data', (d) => {
      err += d.toString();
    });
    proc.on('error', reject);
    proc.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(err.trim() || `ffmpeg exited with code ${code}`));
    });
  });
}

/**
 * Convert uploaded MOV/WebM/etc. to browser-friendly MP4 (H.264, faststart).
 * @returns {{ buffer: Buffer, fileName: string }}
 */
/**
 * @param {{ maxWidth?: number; preset?: string; crf?: number }} [opts]
 */
export async function transcodeUploadToWebMp4(buffer, originalName, opts = {}) {
  const maxWidth = opts.maxWidth ?? 1920;
  const preset = opts.preset ?? process.env.FFMPEG_PRESET ?? 'fast';
  const crf = opts.crf ?? 28;
  const base = String(originalName || 'video')
    .replace(/[/\\]/g, '')
    .replace(/\.[^.]+$/i, '');
  const outName = `${base}-web.mp4`;
  const dir = await mkdtemp(join(tmpdir(), 'mashpi-vid-'));
  const inPath = join(dir, 'input');
  const outPath = join(dir, 'output.mp4');

  try {
    await writeFile(inPath, buffer);
    await runFfmpeg([
      '-y',
      '-i',
      inPath,
      '-an',
      '-vf',
      scaleFilter(maxWidth),
      '-c:v',
      'libx264',
      '-preset',
      preset,
      '-crf',
      String(crf),
      '-movflags',
      '+faststart',
      outPath,
    ]);
    const outBuffer = await readFile(outPath);
    return { buffer: outBuffer, fileName: outName };
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

export function shouldTranscodeVideo(fileName, mimetype, sizeBytes = 0) {
  if (!/^video\//.test(mimetype || '')) return false;
  if (/-web\.mp4$/i.test(String(fileName || ''))) return false;
  if (/\.mp4$/i.test(String(fileName || '')) && sizeBytes > 0 && sizeBytes <= 100 * 1024 * 1024) {
    return false;
  }
  return true;
}