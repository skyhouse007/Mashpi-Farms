/** Never invent `*-web.mp4` on read — only fix delivery query / `*-web.mov` typos. */
export function normalizeHeroVideoUrl(url) {
  if (!url || typeof url !== 'string') return url;
  const trimmed = url.trim();
  if (!trimmed) return trimmed;
  const [base, ...rest] = trimmed.split('?');
  if (/-web\.mov$/i.test(base)) {
    return `${base.replace(/\.mov$/i, '.mp4')}?tr=orig`;
  }
  if (/ik\.imagekit\.io/i.test(base) && /\.(mov|mp4|webm)$/i.test(base) && !/[?&]tr=/i.test(trimmed)) {
    return `${base}?tr=orig`;
  }
  return trimmed;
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