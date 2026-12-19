import { type VideoTransformOverrides } from './videoAdaptive';
import { resolveOptimizedVideoUrl } from './videoResolveUrl';

const prefetched = new Set<string>();

function schedulePrefetch(run: () => void) {
  if (typeof window === 'undefined') return;
  const ric = window.requestIdleCallback;
  if (ric) {
    ric(() => run(), { timeout: 2500 });
  } else {
    window.setTimeout(run, 400);
  }
}

/** Warm HTTP cache for an upcoming clip without attaching a `<video>` decoder. */
export function prefetchVideoPath(videoPath: string, options: VideoTransformOverrides = {}) {
  if (!videoPath || typeof document === 'undefined') return;

  schedulePrefetch(() => {
    const href = resolveOptimizedVideoUrl(videoPath, options)?.trim();
    if (!href || prefetched.has(href)) return;
    if (!/^https?:\/\//i.test(href) && !href.startsWith('/')) return;
    prefetched.add(href);

    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = href;
    if (/^https:\/\//i.test(href)) link.crossOrigin = 'anonymous';
    document.head.appendChild(link);
  });
}

export function prefetchVideoPaths(
  paths: string[],
  options: VideoTransformOverrides = {},
) {
  for (const path of paths) {
    prefetchVideoPath(path, options);
  }
}