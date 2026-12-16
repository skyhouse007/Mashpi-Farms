import { useEffect } from 'react';
import { LUXURY_REST_SLIDES } from '../data/luxuryRestSlides';
import { prefetchVideoPath } from '../lib/videoPrefetch';
import { mediaUrl, videoWebPath } from '../lib/mediaUrl';

const HERO_PATH = '/hero/hero-fresh.mov';

function upsertLink(rel: string, href: string, as?: string) {
  const selector = `link[rel="${rel}"][data-mashpi-video-hint="${rel}"]`;
  let link = document.querySelector<HTMLLinkElement>(selector);
  if (!link) {
    link = document.createElement('link');
    link.rel = rel;
    link.setAttribute('data-mashpi-video-hint', rel);
    document.head.appendChild(link);
  }
  if (as) link.as = as;
  link.href = href;
  if (/^https:\/\//i.test(href)) {
    link.crossOrigin = 'anonymous';
  }
}

/** Early fetch for LCP hero clip (respects ImageKit when enabled). */
export function VideoResourceHints() {
  useEffect(() => {
    const web = videoWebPath(HERO_PATH);
    const href = mediaUrl(web) || web;
    upsertLink('preload', href, 'video');
    upsertLink('prefetch', href);

    const luxuryFirst = LUXURY_REST_SLIDES[0]?.video;
    if (luxuryFirst) {
      prefetchVideoPath(luxuryFirst, { maxWidth: 960, quality: 42 });
    }
  }, []);

  return null;
}