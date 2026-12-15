/** Local public paths → ImageKit `/mashpi/site/…` when VITE_IMAGEKIT_URL_ENDPOINT is set. */
export function mediaUrl(path: string | undefined | null): string {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;

  const [pathname, ...queryParts] = path.split('?');
  const query = queryParts.length ? `?${queryParts.join('?')}` : '';
  const key = pathname.replace(/^\//, '');

  const endpoint = (import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT as string | undefined)?.replace(
    /\/$/,
    '',
  );
  if (!endpoint) return path;

  return `${endpoint}/mashpi/site/${key}${query}`;
}