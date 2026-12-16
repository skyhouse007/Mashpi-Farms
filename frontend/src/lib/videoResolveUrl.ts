import { type VideoTransformOverrides, resolveVideoTransform } from './videoAdaptive';
import { mediaUrl, videoMediaUrl, videoWebPath } from './mediaUrl';

/** Primary playback URL (web MP4, CDN when enabled, with adaptive transform caps). */
export function resolveOptimizedVideoUrl(
  videoPath: string,
  overrides: VideoTransformOverrides = {},
): string {
  if (!videoPath) return '';

  const { maxWidth, quality } = resolveVideoTransform(overrides);
  const webPath = videoWebPath(videoPath);

  if (import.meta.env.VITE_USE_IMAGEKIT_CDN === 'true' && /\.mp4$/i.test(webPath)) {
    const cdn = mediaUrl(webPath);
    if (cdn) return cdn;
  }

  const cdnWeb = videoMediaUrl(webPath, { maxWidth, quality });
  if (/^https?:\/\//i.test(cdnWeb)) return cdnWeb;

  return webPath || videoPath;
}