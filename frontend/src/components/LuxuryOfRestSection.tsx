import { useCallback, useState } from 'react';
import { LUXURY_REST_SLIDES } from '../data/luxuryRestSlides';
import { LuxuryRestVideo } from './LuxuryRestVideo';

function ChevronLeft() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
}

function ChevronUp() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <path d="M18 15l-6-6-6 6" />
    </svg>
  );
}

export function LuxuryOfRestSection() {
  const [index, setIndex] = useState(0);
  const slides = LUXURY_REST_SLIDES;
  const count = slides.length;
  const active = slides[index];

  const goPrev = useCallback(() => {
    setIndex((i) => (i - 1 + count) % count);
  }, [count]);

  const goNext = useCallback(() => {
    setIndex((i) => (i + 1) % count);
  }, [count]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="luxury-rest" aria-label="Mashpi Farms experiences">
      <div className="luxury-rest__media" aria-roledescription="carousel">
        {slides.map((slide, i) => (
          <LuxuryRestVideo
            key={slide.video}
            videoPath={slide.video}
            active={i === index}
            ariaLabel={slide.ariaLabel}
          />
        ))}
        <p className="sr-only" aria-live="polite">
          {index + 1} of {count}: {active?.ariaLabel}
        </p>
        {count > 1 && (
          <>
            <button
              type="button"
              className="luxury-rest__nav luxury-rest__nav--prev"
              onClick={goPrev}
              aria-label="Previous video"
            >
              <ChevronLeft />
            </button>
            <button
              type="button"
              className="luxury-rest__nav luxury-rest__nav--next"
              onClick={goNext}
              aria-label="Next video"
            >
              <ChevronRight />
            </button>
          </>
        )}
      </div>

      <div className="luxury-rest__panel">
        <div className="luxury-rest__panel-inner">
          <h2 className="luxury-rest__heading" key={active?.heading}>
            {active?.heading}
          </h2>
        </div>
        <button type="button" className="luxury-rest__top" onClick={scrollToTop} aria-label="Back to top">
          <ChevronUp />
        </button>
      </div>
    </section>
  );
}