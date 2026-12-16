export type VideoTransformOverrides = {
  maxWidth?: number;
  quality?: number;
};

type NetworkInformationLike = {
  saveData?: boolean;
  effectiveType?: string;
};

function isMobileVideoProfile(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;
}

/** Simultaneous background decoders: tighter on phones to avoid jank. */
export function getMaxConcurrentVideoSlots(): number {
  return isMobileVideoProfile() ? 2 : 3;
}

/** Caps resolution/quality from Network Information API without exceeding caller caps. */
export function resolveVideoTransform(
  overrides: VideoTransformOverrides = {},
): { maxWidth: number; quality: number } {
  const capWidth = overrides.maxWidth ?? 1280;
  const capQuality = overrides.quality ?? 45;

  let maxWidth = capWidth;
  let quality = capQuality;

  if (isMobileVideoProfile()) {
    maxWidth = Math.min(maxWidth, 960);
    quality = Math.min(quality, 42);
  }

  if (typeof navigator === 'undefined') {
    return { maxWidth, quality };
  }

  const conn = (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
  if (!conn) {
    return { maxWidth, quality };
  }

  if (conn.saveData) {
    maxWidth = Math.min(maxWidth, 720);
    quality = Math.min(quality, 36);
  }

  const et = conn.effectiveType ?? '';
  if (et === 'slow-2g' || et === '2g') {
    maxWidth = Math.min(maxWidth, 640);
    quality = Math.min(quality, 32);
  } else if (et === '3g') {
    maxWidth = Math.min(maxWidth, 960);
    quality = Math.min(quality, 40);
  }

  return { maxWidth, quality };
}