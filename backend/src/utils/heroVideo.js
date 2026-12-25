function pathnameToWebMp4(pathname) {
  if (/-web\.mp4$/i.test(pathname)) return pathname;
  if (/-web\.mov$/i.test(pathname)) return pathname.replace(/\.mov$/i, '.mp4');
  if (/\.mov$/i.test(pathname)) return pathname.replace(/\.mov$/i, '-web.mp4');
  if (/\.mp4$/i.test(pathname)) return pathname.replace(/\.mp4$/i, '-web.mp4');
  return pathname;
}

/** API clients should play ffmpeg `*-web.mp4` on ImageKit (faststart H.264), not raw MOV or full-size MP4. */
export function normalizeHeroVideoUrl(url) {
  if (!url || typeof url !== 'string') return url;
  const trimmed = url.trim();
  if (!trimmed) return trimmed;
  const [base, ...rest] = trimmed.split('?');
  const query = rest.length ? `?${rest.join('?')}` : '';
  const next = pathnameToWebMp4(base);
  if (next === base && !query) return trimmed;
  if (/ik\.imagekit\.io/i.test(base) || /\.(mov|mp4)$/i.test(base)) {
    return `${next}?tr=orig`;
  }
  return next + query;
}

export function serializeCottage(cottage) {
  const doc = cottage.toObject ? cottage.toObject() : { ...cottage };
  if (doc.heroVideo) {
    doc.heroVideo = normalizeHeroVideoUrl(doc.heroVideo);
  }
  return doc;
}

export function serializeCottages(cottages) {
  return cottages.map((c) => serializeCottage(c));
}