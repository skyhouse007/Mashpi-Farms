import ImageKit, { toFile } from '@imagekit/nodejs';

const ALLOWED_FOLDERS = new Set(['guest-ids', 'cottages', 'gallery', 'farm', 'site']);

let client;

export function isImageKitConfigured() {
  return Boolean(process.env.IMAGEKIT_PRIVATE_KEY && process.env.IMAGEKIT_URL_ENDPOINT);
}

function getClient() {
  if (!isImageKitConfigured()) {
    const err = new Error('ImageKit is not configured. Set IMAGEKIT_PRIVATE_KEY and IMAGEKIT_URL_ENDPOINT in backend/.env');
    err.status = 503;
    throw err;
  }
  if (!client) {
    client = new ImageKit({
      privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
    });
  }
  return client;
}

function sanitizeFolder(folder) {
  const raw = String(folder || 'cottages').trim().toLowerCase();
  if (raw === 'site' || raw.startsWith('site/')) {
    const suffix = raw
      .replace(/^site\/?/, '')
      .replace(/[^a-z0-9/-]/g, '')
      .replace(/\/+/g, '/')
      .replace(/^\/|\/$/g, '');
    return suffix ? `/mashpi/site/${suffix}` : '/mashpi/site';
  }
  const key = raw.replace(/[^a-z0-9-]/g, '');
  if (!ALLOWED_FOLDERS.has(key)) {
    const err = new Error(`Invalid upload folder. Use one of: ${[...ALLOWED_FOLDERS].join(', ')}`);
    err.status = 400;
    throw err;
  }
  return `/mashpi/${key}`;
}

function safeFileName(name) {
  const base = String(name || 'upload')
    .replace(/[/\\]/g, '')
    .replace(/[^\w.\-() ]+/g, '')
    .trim();
  return base.slice(0, 120) || `file-${Date.now()}`;
}

export async function uploadBuffer({ buffer, fileName, folder, useUniqueFileName = true }) {
  const ik = getClient();
  const safeName = safeFileName(fileName);
  const response = await ik.files.upload({
    file: await toFile(buffer, safeName),
    fileName: safeName,
    folder: sanitizeFolder(folder),
    useUniqueFileName,
  });
  return {
    url: response.url,
    fileId: response.fileId,
    filePath: response.filePath,
    thumbnailUrl: response.thumbnailUrl,
  };
}

export async function uploadDataUrl(dataUrl, fileName, folder) {
  const match = /^data:([^;]+);base64,(.+)$/.exec(dataUrl);
  if (!match) {
    const err = new Error('Invalid document data');
    err.status = 400;
    throw err;
  }
  const buffer = Buffer.from(match[2], 'base64');
  return uploadBuffer({ buffer, fileName, folder });
}