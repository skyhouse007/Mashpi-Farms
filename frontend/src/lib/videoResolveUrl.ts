import { type VideoTransformOverrides, resolveVideoTransform } from './videoAdaptive';
import {
  imageKitPlaybackVideoUrl,
  imageKitSiteVideoUrl,
  isPrecompressedWebMp4,
  preferImageKitForSiteMedia,
  videoMediaUrl,
  videoWebPath,
} from './mediaUrl';

/**
 * Primary playback URL.
 * `*-web.mp4` on production → ImageKit (Vercel dist omits local /videos). Local dev → /public paths.
 */
export function resolveOptimizedVideoUrl(
  videoPath: string,
  overrides: VideoTransformOverrides = {},
): string {
  if (!videoPath) return '';

  const webPath = videoWebPath(videoPath);

  if (/^https?:\/\//i.test(videoPath) && /ik\.imagekit\.io/i.test(videoPath)) {
    const webBase = webPath.split('?')[0] ?? '';
    if (isPrecompressedWebMp4(webBase) || (webPath !== videoPath && /\.mp4$/i.test(webBase))) {
      return imageKitPlaybackVideoUrl(webPath);
    }
    return imageKitPlaybackVideoUrl(videoPath);
  }

  if (isPrecompressedWebMp4(webPath) || isPrecompressedWebMp4(videoPath)) {
    if (preferImageKitForSiteMedia()) {
      const cdn = imageKitSiteVideoUrl(webPath);
      if (/^https?:\/\//i.test(cdn)) return cdn;
    }
    return webPath;
  }

  const { maxWidth, quality } = resolveVideoTransform(overrides);

  if (preferImageKitForSiteMedia() && /\.mp4$/i.test(webPath)) {
    const plain = imageKitSiteVideoUrl(webPath);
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
    const cdn = imageKitSiteVideoUrl(webPath);
    const hasCdn = /^https?:\/\//i.test(cdn);
    return {
      primary,
      fallback: primary === webPath && hasCdn ? cdn : webPath,
    };
  }

  if (preferImageKitForSiteMedia()) {
    const plainCdn = imageKitSiteVideoUrl(webPath);
    const transformed = videoMediaUrl(webPath, overrides);
    return {
      primary,
      fallback:
        primary !== transformed && /^https?:\/\//i.test(transformed) ? transformed : plainCdn,
    };
  }

  return { primary, fallback: webPath || videoPath };
}