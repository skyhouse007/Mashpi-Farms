import { useCallback, useRef } from 'react';
import { LUXURY_REST_SLIDES } from '../data/luxuryRestSlides';
import { LuxuryRestVideo } from './LuxuryRestVideo';

function LuxuryRestBlock({
  copyTheme,
  index,
  slide,
}: {
  copyTheme: 'book' | 'welcome' | 'header';
  index: number;
  slide: (typeof LUXURY_REST_SLIDES)[number];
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
          onNaturalHeight={syncBandHeight}
        />
      </section>
    </article>
  );
}

export function LuxuryOfRestSection() {
  return (
    <div className="luxury-rest-stack">
      {LUXURY_REST_SLIDES.map((slide, index) => {
        const copyTheme = (['book', 'welcome', 'book', 'welcome', 'book'] as const)[index] ?? 'welcome';

        return (
          <LuxuryRestBlock key={slide.video} copyTheme={copyTheme} index={index} slide={slide} />
        );
      })}
    </div>
  );
}