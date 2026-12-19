import { useEffect } from 'react';
import { LUXURY_REST_SLIDES } from '../data/luxuryRestSlides';
import { prefetchVideoPath } from '../lib/videoPrefetch';

/** Warm cache for first below-fold luxury clip; hero video is loaded by the hero component. */
export function VideoResourceHints() {
  useEffect(() => {
    const luxuryFirst = LUXURY_REST_SLIDES[0]?.video;
    if (luxuryFirst) {
      prefetchVideoPath(luxuryFirst, { maxWidth: 960, quality: 42 });
    }
  }, []);

  return null;
}