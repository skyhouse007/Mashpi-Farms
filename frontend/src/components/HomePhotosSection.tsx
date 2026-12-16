import { useCallback, useEffect, useState } from 'react';
import { HOME_PHOTOS } from '../data/homePhotos';
import { SiteImage } from './SiteMedia';

const SLIDE_MS = 5500;

function CarouselChevron({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg
      className="w-5 h-5 sm:w-6 sm:h-6"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {direction === 'left' ? (
        <path d="M14 6l-6 6 6 6" />
      ) : (
        <path d="M10 6l6 6-6 6" />
      )}
    </svg>
  );
}

export function HomePhotosSection() {
  const count = HOME_PHOTOS.length;
  const [index, setIndex] = useState(0);
  const [autoKey, setAutoKey] = useState(0);

  const goNext = useCallback(() => {
    setIndex((i) => (i + 1) % count);
    setAutoKey((k) => k + 1);
  }, [count]);

  const goPrev = useCallback(() => {
    setIndex((i) => (i - 1 + count) % count);
    setAutoKey((k) => k + 1);
  }, [count]);

  useEffect(() => {
    if (count <= 1) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % count);
    }, SLIDE_MS);

    return () => window.clearInterval(id);
  }, [count, autoKey]);

  const showNav = count > 1;

  return (
    <section className="home-photos" aria-labelledby="home-photos-heading">
      <h2 id="home-photos-heading" className="home-photos__heading">
        Gallery
      </h2>
      <div className="home-photos__carousel-wrap">
        <div className="home-photos__carousel-stage">
          <div
            className="home-photos__carousel w-full overflow-hidden"
            role="region"
            aria-roledescription="carousel"
            aria-label="Property photos"
          >
            <ul
              className="home-photos__track flex motion-reduce:transition-none"
              style={{ transform: `translateX(-${index * 100}%)` }}
              aria-live="polite"
            >
              {HOME_PHOTOS.map((photo, i) => (
                <li
                  key={photo.src}
                  className="home-photos__slide"
                  aria-roledescription="slide"
                  aria-label={`${i + 1} of ${count}`}
                  aria-hidden={i !== index}
                >
                  <figure className="home-photos__item">
                    <SiteImage
                      src={photo.src}
                      alt={photo.alt}
                      className="home-photos__image"
                      loading={i === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                      {...(i === 0 ? ({ fetchpriority: 'high' } as const) : {})}
                    />
                  </figure>
                </li>
              ))}
            </ul>
          </div>

          {showNav ? (
            <>
              <button
                type="button"
                className="home-photos__nav home-photos__nav--overlay home-photos__nav--prev"
                onClick={goPrev}
                aria-label="Previous photo"
              >
                <CarouselChevron direction="left" />
              </button>
              <button
                type="button"
                className="home-photos__nav home-photos__nav--overlay home-photos__nav--next"
                onClick={goNext}
                aria-label="Next photo"
              >
                <CarouselChevron direction="right" />
              </button>
              <div className="home-photos__dots home-photos__dots--overlay" role="tablist" aria-label="Choose photo">
                {HOME_PHOTOS.map((photo, i) => (
                  <button
                    key={photo.src}
                    type="button"
                    className={`home-photos__dot${i === index ? ' home-photos__dot--active' : ''}`}
                    onClick={() => {
                      setIndex(i);
                      setAutoKey((k) => k + 1);
                    }}
                    aria-label={`Show photo ${i + 1} of ${count}`}
                    aria-current={i === index ? 'true' : undefined}
                  />
                ))}
              </div>
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}