import { spawn } from 'node:child_process';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const SCALE = "scale='min(1920,iw)':-2:flags=lanczos";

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
export async function transcodeUploadToWebMp4(buffer, originalName) {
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
      SCALE,
      '-c:v',
      'libx264',
      '-preset',
      'medium',
      '-crf',
      '27',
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

export function shouldTranscodeVideo(fileName, mimetype) {
  if (!/^video\//.test(mimetype || '')) return false;
  if (/-web\.mp4$/i.test(String(fileName || ''))) return false;
  return true;
}