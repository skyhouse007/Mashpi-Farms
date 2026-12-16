import { type VideoTransformOverrides, resolveVideoTransform } from './videoAdaptive';
import {
  imageKitSiteUrl,
  isPrecompressedWebMp4,
  preferImageKitForSiteMedia,
  videoMediaUrl,
  videoWebPath,
} from './mediaUrl';

/**
 * Primary playback URL.
 * Pre-compressed `*-web.mp4` always load from `/videos/…` (ImageKit video often 403s).
 */
export function resolveOptimizedVideoUrl(
  videoPath: string,
  overrides: VideoTransformOverrides = {},
): string {
  if (!videoPath) return '';

  const webPath = videoWebPath(videoPath);

  if (isPrecompressedWebMp4(webPath) || isPrecompressedWebMp4(videoPath)) {
    return webPath;
  }

  const { maxWidth, quality } = resolveVideoTransform(overrides);

  if (preferImageKitForSiteMedia() && /\.mp4$/i.test(webPath)) {
    const plain = imageKitSiteUrl(webPath);
    if (/^https?:\/\//i.test(plain)) return plain;
  }

  const cdnWeb = videoMediaUrl(webPath, { maxWidth, quality });
  if (/^https?:\/\//i.test(cdnWeb)) return cdnWeb;

  return webPath || videoPath;
}

export function resolveVideoPlaybackSources(
  videoPath: string,
  overrides: VideoTransformOverrides = {},
): { primary: string; fallback: string } {
  const webPath = videoWebPath(videoPath);
  const primary = resolveOptimizedVideoUrl(videoPath, overrides);

  if (isPrecompressedWebMp4(webPath)) {
    const cdn = imageKitSiteUrl(webPath);
    return {
      primary,
      fallback: /^https?:\/\//i.test(cdn) ? cdn : webPath,
    };
  }

  if (preferImageKitForSiteMedia()) {
    const plainCdn = imageKitSiteUrl(webPath);
    const transformed = videoMediaUrl(webPath, overrides);
    return {
      primary,
      fallback:
        primary !== transformed && /^https?:\/\//i.test(transformed) ? transformed : plainCdn,
    };
  }

  return { primary, fallback: webPath || videoPath };
}