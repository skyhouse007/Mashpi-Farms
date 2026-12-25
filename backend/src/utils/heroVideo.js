/** API clients should never receive raw ImageKit `.mov` hero URLs (browsers prefer `-web.mp4`). */
export function normalizeHeroVideoUrl(url) {
  if (!url || typeof url !== 'string') return url;
  const trimmed = url.trim();
  if (!trimmed) return trimmed;
  const base = trimmed.split('?')[0];
  if (/\.mov$/i.test(base)) {
    return `${base.replace(/\.mov$/i, '-web.mp4')}?tr=orig`;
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