export function imageKitSiteUrl(path: string | undefined | null): string {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;

  const endpoint = (import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT as string | undefined)?.replace(
    /\/$/,
    '',
  );
  if (!endpoint) return path;

  const [pathname, ...queryParts] = path.split('?');
  const query = queryParts.length ? `?${queryParts.join('?')}` : '';
  const key = pathname.replace(/^\//, '');

  return `${endpoint}/mashpi/site/${key}${query}`;
}

function isVideoAssetPath(pathOrUrl: string): boolean {
  return /\.(mov|mp4|webm)$/i.test(pathOrUrl.split('?')[0] ?? '');
}

function isImageKitHttpUrl(pathOrUrl: string): boolean {
  return /^https?:\/\//i.test(pathOrUrl) && /ik\.imagekit\.io/i.test(pathOrUrl);
}

function appendImageKitTrOrig(url: string): string {
  if (/[?&]tr=/i.test(url)) return url;
  return url.includes('?') ? `${url}&tr=orig` : `${url}?tr=orig`;
}

/**
 * ImageKit video delivery for this account requires a transformation param; bare `.mp4` URLs return 403.
 * `tr=orig` serves the uploaded file bytes (verified on mashpi/site hero + videos).
 */
export function imageKitSiteVideoUrl(path: string | undefined | null): string {
  const url = imageKitSiteUrl(path);
  if (!/^https?:\/\//i.test(url) || !isVideoAssetPath(url)) return url;
  return appendImageKitTrOrig(url);
}

/**
 * ImageKit URL for playback. This account only allows `tr=orig` on video (transforms return 403).
 * Upload non-MP4 clips through admin so the API can ffmpeg → MP4 before ImageKit.
 */
export function imageKitPlaybackVideoUrl(path: string | undefined | null): string {
  return imageKitSiteVideoUrl(path);
}

/** If `*-web.mp4` is missing on ImageKit, fall back to the original upload (`.mp4` / `.MP4`). */
export function imageKitFullSizeMp4Fallback(webMp4Url: string): string {
  if (!webMp4Url || !/ik\.imagekit\.io/i.test(webMp4Url)) return '';
  const base = webMp4Url.split('?')[0] ?? '';
  if (!/-web\.mp4$/i.test(base)) return '';
  const stem = base.replace(/-web\.mp4$/i, '');
  return imageKitPlaybackVideoUrl(`${stem}.mp4`) || imageKitPlaybackVideoUrl(`${stem}.MP4`);
}

/**
 * Production builds omit gitignored `/videos/*.mp4`; ImageKit is required on the live site.
 * Local dev serves from `public/` unless `VITE_FORCE_IMAGEKIT_IN_DEV=true` (avoids 404s when
 * graded stills are not uploaded to ImageKit yet).
 */
export function preferImageKitForSiteMedia(): boolean {
  const endpoint = (import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT as string | undefined)?.trim();
  if (!endpoint) return false;
  if (import.meta.env.DEV && import.meta.env.VITE_FORCE_IMAGEKIT_IN_DEV !== 'true') return false;
  if (import.meta.env.VITE_USE_IMAGEKIT_CDN === 'true') return true;
  return import.meta.env.PROD;
}

/** Local public paths → ImageKit `/mashpi/site/…` when CDN is enabled. */
export function mediaUrl(path: string | undefined | null): string {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;

  const endpoint = (import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT as string | undefined)?.replace(
    /\/$/,
    '',
  );
  if (!preferImageKitForSiteMedia()) return path;
  if (!endpoint) return path;

  const [pathname, ...queryParts] = path.split('?');
  const query = queryParts.length ? `?${queryParts.join('?')}` : '';
  const key = pathname.replace(/^\//, '');

  return `${endpoint}/mashpi/site/${key}${query}`;
}

const SPOTLIGHT_IMAGE_TRANSFORM = 'tr=w-720,h-900,c-at_max';

/** Small ImageKit variant for horizontal gallery thumb strips. */
export function galleryThumbUrl(path: string | undefined | null): string {
  const url = mediaUrl(path);
  if (!url) return '';
  if (!/ik\.imagekit\.io/i.test(url)) return url;
  const base = url.split('?')[0];
  return `${base}?tr=w-320,h-240,c-at_max,q-80`;
}

export function spotlightImageUrl(path: string | undefined | null): string {
  const url = mediaUrl(path);
  if (!url || !/ik\.imagekit\.io/i.test(url)) return url;
  const base = url.split('?')[0];
  return `${base}?${SPOTLIGHT_IMAGE_TRANSFORM}`;
}

export function preloadImageUrl(url: string): void {
  if (!url || typeof window === 'undefined') return;
  const img = new window.Image();
  img.decoding = 'async';
  img.src = url;
}

export type VideoTransformOptions = {
  maxWidth?: number;
  quality?: number;
};

function videoTransformQuery({ maxWidth = 1280, quality = 45 }: VideoTransformOptions = {}): string {
  return `tr=w-${maxWidth},q-${quality},f-mp4`;
}

/** Git/LFS-free web encodes — serve as-is from CDN (no ik-video transform). */
export function isPrecompressedWebMp4(path: string | undefined | null): boolean {
  if (!path) return false;
  return /-web\.mp4$/i.test(path.split('?')[0]);
}

function splitUrlPathQuery(url: string): { path: string; query: string } {
  const [path, ...rest] = url.split('?');
  return { path: path ?? url, query: rest.length ? `?${rest.join('?')}` : '' };
}

function pathnameToWebMp4(pathname: string): string {
  if (/-web\.mp4$/i.test(pathname)) return pathname;
  if (/-web\.mov$/i.test(pathname)) return pathname.replace(/\.mov$/i, '.mp4');
  if (/\.mov$/i.test(pathname)) return pathname.replace(/\.mov$/i, '-web.mp4');
  if (/\.mp4$/i.test(pathname)) return pathname.replace(/\.mp4$/i, '-web.mp4');
  return pathname;
}

/**
 * Local `/videos/…` paths → `*-web.mp4` convention under `public/`.
 * ImageKit URLs are returned as-is except `*-web.mov` → `*-web.mp4` (never invent `*-web.mp4` on CDN).
 */
export function videoWebPath(path: string | undefined | null): string {
  if (!path) return '';
  const { path: pathname, query } = splitUrlPathQuery(path);
  if (/^https?:\/\//i.test(path)) {
    if (/-web\.mov$/i.test(pathname)) {
      return pathname.replace(/\.mov$/i, '.mp4') + query;
    }
    return path;
  }
  return pathnameToWebMp4(pathname) + query;
}

/** Optional ffmpeg sibling on ImageKit — use only as a fallback after the stored URL fails. */
export function imageKitTranscodedWebMp4Sibling(url: string): string {
  if (!url || !/ik\.imagekit\.io/i.test(url)) return '';
  const base = url.split('?')[0] ?? '';
  if (/-web\.mp4$/i.test(base)) return '';
  if (/\.mov$/i.test(base)) return imageKitPlaybackVideoUrl(base.replace(/\.mov$/i, '-web.mp4'));
  if (/\.mp4$/i.test(base)) return imageKitPlaybackVideoUrl(base.replace(/\.mp4$/i, '-web.mp4'));
  return '';
}

/** Browser-friendly MP4 from ImageKit with size/quality caps when transcoding is available. */
export function videoMediaUrl(
  path: string | undefined | null,
  options?: VideoTransformOptions,
): string {
  if (!path) return '';
  if (isImageKitHttpUrl(path) && isVideoAssetPath(path)) {
    return imageKitPlaybackVideoUrl(path);
  }

  const cdn = mediaUrl(path);
  if (!/^https?:\/\//i.test(cdn)) return cdn;

  const tr = videoTransformQuery(options);
  const pathname = cdn.split('?')[0];
  const querySuffix = cdn.includes('?') ? cdn.slice(cdn.indexOf('?')) : '';

  if (isPrecompressedWebMp4(pathname)) {
    return appendImageKitTrOrig(cdn);
  }

  if (/\.mp4$/i.test(pathname)) {
    return `${pathname}${querySuffix ? `${querySuffix}&` : '?'}${tr.replace(/^\?/, '')}`;
  }
  if (/\.(mov|webm)$/i.test(pathname)) {
    return `${pathname}/ik-video.mp4?${tr.replace(/^\?/, '')}`;
  }
  return cdn;
}

/** Direct original file from ImageKit (largest — last resort). */
export function videoDeliveryUrl(path: string | undefined | null): string {
  if (!path) return '';
  if (isImageKitHttpUrl(path) && isVideoAssetPath(path)) {
    return imageKitSiteVideoUrl(path);
  }
  if (/^https?:\/\//i.test(path)) return path;
  const cdn = mediaUrl(path);
  if (!/^https?:\/\//i.test(cdn)) return path;
  const base = cdn.split('?')[0];
  return /\.(mov|mp4|webm)$/i.test(base) ? `${base}?tr=orig` : cdn;
}

/**
 * Optional video poster. Local dev paths skip posters (no CDN). On ImageKit we omit posters:
 * `/ik-thumbnail.jpg` often returns 403 when video thumbnails / transforms are restricted on the account.
 * Clips are autoplay+muted and drop the poster on `playing` anyway.
 */
export function videoPosterUrl(path: string | undefined | null, _options?: { maxWidth?: number }): string {
  if (!path) return '';
  if (preferImageKitForSiteMedia()) return '';
  const cdn = mediaUrl(path);
  if (!/^https?:\/\//i.test(cdn)) return '';
  return '';
}

export function mediaSources(path: string | undefined | null): { primary: string; fallback: string } {
  if (!path) return { primary: '', fallback: '' };
  if (/^https?:\/\//i.test(path)) return { primary: path, fallback: path };
  return { primary: mediaUrl(path), fallback: path };
}