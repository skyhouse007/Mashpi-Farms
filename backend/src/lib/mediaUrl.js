export function mediaUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;

  const [pathname, ...queryParts] = String(path).split('?');
  const query = queryParts.length ? `?${queryParts.join('?')}` : '';
  const key = pathname.replace(/^\//, '');

  const endpoint = process.env.IMAGEKIT_URL_ENDPOINT?.replace(/\/$/, '');
  if (!endpoint) return path;

  return `${endpoint}/mashpi/site/${key}${query}`;
}