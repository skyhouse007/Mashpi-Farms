import { useCallback, useEffect, useRef, useState } from 'react';
import { LUXURY_REST_SLIDES } from '../data/luxuryRestSlides';
import { useInView } from '../hooks/useInView';
import { prefetchVideoPath, prefetchVideoPaths } from '../lib/videoPrefetch';
import { LuxuryRestVideo } from './LuxuryRestVideo';

const LUXURY_PREFETCH_OPTS = { maxWidth: 960, quality: 42 } as const;

function LuxuryRestBlock({
  copyTheme,
  index,
  slide,
  stackPreload,
  onMediaVisible,
}: {
  copyTheme: 'book' | 'welcome' | 'header';
  index: number;
  slide: (typeof LUXURY_REST_SLIDES)[number];
  stackPreload: boolean;
  onMediaVisible: (index: number) => void;
}) {
  const articleRef = useRef<HTMLElement>(null);
  const { ref: mediaRef, inView: mediaInView } = useInView<HTMLElement>({
    rootMargin: '5% 0px',
    threshold: 0.2,
    once: false,
  });

  const syncBandHeight = useCallback((height: number) => {
    if (height <= 0) return;
    if (window.matchMedia('(min-width: 768px)').matches) return;
    articleRef.current?.style.setProperty('--luxury-rest-band-h', `${Math.round(height)}px`);
  }, []);

  useEffect(() => {
    if (mediaInView) onMediaVisible(index);
  }, [mediaInView, index, onMediaVisible]);

  return (
    <article
      ref={articleRef}
      className={`luxury-rest-block${index % 2 === 1 ? ' luxury-rest-block--reverse' : ''}`}
    >
      <section
        className={`luxury-rest__copy luxury-rest__copy-${copyTheme} section-pad text-center`}
        aria-labelledby={`luxury-rest-heading-${index}`}
      >
        <div className="max-w-4xl mx-auto px-2">
          <h2 id={`luxury-rest-heading-${index}`} className="luxury-rest__heading">
            {slide.heading}
          </h2>
          {slide.lead ? <p className="luxury-rest__lead">{slide.lead}</p> : null}
        </div>
      </section>
      <section
        ref={mediaRef}
        className="luxury-rest__media"
        aria-label={slide.ariaLabel}
      >
        <LuxuryRestVideo
          videoPath={slide.video}
          ariaLabel={slide.ariaLabel}
          index={index}
          stackPreload={stackPreload}
          playWhen={mediaInView}
          onNaturalHeight={syncBandHeight}
        />
      </section>
    </article>
  );
}

export function LuxuryOfRestSection() {
  const stackRef = useRef<HTMLDivElement>(null);
  const [stackPreload, setStackPreload] = useState(false);

  const handleMediaVisible = useCallback((visibleIndex: number) => {
    const next = LUXURY_REST_SLIDES[visibleIndex + 1];
    if (next) prefetchVideoPath(next.video, LUXURY_PREFETCH_OPTS);
  }, []);

  useEffect(() => {
    const el = stackRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setStackPreload(true);
      return;
    }

    const preloadObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setStackPreload(true);
          preloadObserver.disconnect();
        }
      },
      { rootMargin: '1200px 0px', threshold: 0 },
    );

    preloadObserver.observe(el);

    return () => {
      preloadObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!stackPreload) return;
    prefetchVideoPaths(
      LUXURY_REST_SLIDES.slice(0, 2).map((s) => s.video),
      LUXURY_PREFETCH_OPTS,
    );
  }, [stackPreload]);

  return (
    <div ref={stackRef} className="luxury-rest-stack">
      {LUXURY_REST_SLIDES.map((slide, index) => {
        const copyTheme = (['book', 'welcome', 'book', 'welcome', 'book'] as const)[index] ?? 'welcome';

        return (
          <LuxuryRestBlock
            key={slide.video}
            copyTheme={copyTheme}
            index={index}
            slide={slide}
            stackPreload={stackPreload}
            onMediaVisible={handleMediaVisible}
          />
        );
      })}
    </div>
  );
}