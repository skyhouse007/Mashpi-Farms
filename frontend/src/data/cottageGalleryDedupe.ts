/** Canonical `/images/...` path (ImageKit → local site path). */
export function canonicalCottageGalleryPath(src: string): string {
  const trimmed = src.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const { pathname } = new URL(trimmed);
      const site = pathname.match(/\/mashpi\/site(\/.*)$/i);
      if (site?.[1]) return site[1];
    } catch {
      /* ignore */
    }
  }
  return trimmed;
}

/** Milliseconds from DJI filename segment `DJI_YYYYMMDDHHmmss`. */
export function djiCaptureTimeMs(path: string): number | null {
  const m = path.match(/DJI_(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})_/);
  if (!m) return null;
  return Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]);
}

/** Drop back-to-back DJI exports with identical capture time + encoded file size. */
function dedupeDjiFrameSignatures(paths: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const path of paths) {
    const m = path.match(/DJI_(\d{14})_\d+_D_JPG_(\d+)_/);
    if (!m) {
      out.push(path);
      continue;
    }
    const sig = `${m[1]}:${m[2]}`;
    if (seen.has(sig)) continue;
    seen.add(sig);
    out.push(path);
  }
  return out;
}

/**
 * For long drone-only galleries, keep frames at least `minGapMs` apart so the hero strip
 * does not feel like the same aerial repeated.
 */
export function thinRepetitiveDroneGallery(paths: string[], minGapMs = 22_000): string[] {
  if (paths.length <= 12) return paths;

  const withTimes = paths.map((path) => ({ path, ms: djiCaptureTimeMs(path) }));
  const timedCount = withTimes.filter((p) => p.ms != null).length;
  if (timedCount < paths.length * 0.5) return paths;

  const out: string[] = [];
  let lastKeptMs: number | null = null;

  for (const { path, ms } of withTimes) {
    if (ms == null) {
      out.push(path);
      continue;
    }
    if (lastKeptMs == null || ms - lastKeptMs >= minGapMs) {
      out.push(path);
      lastKeptMs = ms;
    }
  }

  const last = paths[paths.length - 1];
  if (last && out[out.length - 1] !== last) out.push(last);

  return out.length >= 4 ? out : paths;
}

/** Signature + time thinning for cottage hero / lightbox lists. */
export function refineCottageGalleryForDisplay(paths: string[]): string[] {
  if (paths.length <= 1) return paths;
  const sigDeduped = dedupeDjiFrameSignatures(paths);
  return thinRepetitiveDroneGallery(sigDeduped);
}