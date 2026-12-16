import { useCallback, useEffect, useRef, useState } from 'react';
import { LUXURY_REST_SLIDES } from '../data/luxuryRestSlides';
import { LuxuryRestVideo } from './LuxuryRestVideo';

function LuxuryRestBlock({
  copyTheme,
  index,
  slide,
  stackPreload,
  stackPlaying,
}: {
  copyTheme: 'book' | 'welcome' | 'header';
  index: number;
  slide: (typeof LUXURY_REST_SLIDES)[number];
  stackPreload: boolean;
  stackPlaying: boolean;
}) {
  const articleRef = useRef<HTMLElement>(null);

  const syncBandHeight = useCallback((height: number) => {
    if (height <= 0) return;
    articleRef.current?.style.setProperty('--luxury-rest-band-h', `${Math.round(height)}px`);
  }, []);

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
      <section className="luxury-rest__media" aria-label={slide.ariaLabel}>
        <LuxuryRestVideo
          videoPath={slide.video}
          ariaLabel={slide.ariaLabel}
          index={index}
          stackPreload={stackPreload}
          stackPlaying={stackPlaying}
          onNaturalHeight={syncBandHeight}
        />
      </section>
    </article>
  );
}

export function LuxuryOfRestSection() {
  const stackRef = useRef<HTMLDivElement>(null);
  const [stackPreload, setStackPreload] = useState(false);
  const [stackPlaying, setStackPlaying] = useState(false);

  useEffect(() => {
    const el = stackRef.current;
    if (!el) return;

    const syncFromLayout = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.top < vh * 1.25 && rect.bottom > -vh * 0.25) {
        setStackPreload(true);
        setStackPlaying(true);
      } else if (rect.top < vh * 1.25) {
        setStackPreload(true);
      }
    };

    syncFromLayout();

    if (typeof IntersectionObserver === 'undefined') {
      setStackPreload(true);
      setStackPlaying(true);
      return;
    }

    const preloadObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setStackPreload(true);
          preloadObserver.disconnect();
        }
      },
      { rootMargin: '1400px 0px', threshold: 0 },
    );

    const playObserver = new IntersectionObserver(
      ([entry]) => {
        setStackPlaying(Boolean(entry?.isIntersecting));
      },
      { rootMargin: '20% 0px', threshold: 0 },
    );

    preloadObserver.observe(el);
    playObserver.observe(el);

    return () => {
      preloadObserver.disconnect();
      playObserver.disconnect();
    };
  }, []);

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
            stackPlaying={stackPlaying}
          />
        );
      })}
    </div>
  );
}