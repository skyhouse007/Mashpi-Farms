/** Local public paths → ImageKit `/mashpi/site/…` when CDN is enabled. */
export function mediaUrl(path: string | undefined | null): string {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;

  const endpoint = (import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT as string | undefined)?.replace(
    /\/$/,
    '',
  );
  const useCdn =
    import.meta.env.VITE_USE_IMAGEKIT_CDN === 'true' && Boolean(endpoint);

  if (!useCdn) return path;

  const [pathname, ...queryParts] = path.split('?');
  const query = queryParts.length ? `?${queryParts.join('?')}` : '';
  const key = pathname.replace(/^\//, '');

  return `${endpoint}/mashpi/site/${key}${query}`;
}

/** CDN URL with same-path fallback when ImageKit is unreachable or over quota. */
/** Browser-friendly MP4 from ImageKit (MOV/WEBM originals). Local paths unchanged. */
export function videoMediaUrl(path: string | undefined | null): string {
  if (!path) return '';
  const cdn = mediaUrl(path);
  if (!/^https?:\/\//i.test(cdn)) return cdn;
  if (/\.(mov|webm)(\?|$)/i.test(cdn)) return `${cdn.split('?')[0]}/ik-video.mp4`;
  return cdn;
}

/** Direct original file from ImageKit (use when ik-video transcoding is unavailable). */
export function videoDeliveryUrl(path: string | undefined | null): string {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  const cdn = mediaUrl(path);
  if (!/^https?:\/\//i.test(cdn)) return path;
  const base = cdn.split('?')[0];
  return /\.(mov|mp4|webm)$/i.test(base) ? `${base}?tr=orig` : cdn;
}

export function mediaSources(path: string | undefined | null): { primary: string; fallback: string } {
  if (!path) return { primary: '', fallback: '' };
  if (/^https?:\/\//i.test(path)) return { primary: path, fallback: path };
  return { primary: mediaUrl(path), fallback: path };
}