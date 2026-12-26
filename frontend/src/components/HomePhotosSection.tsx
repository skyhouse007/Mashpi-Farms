import { useCallback, useRef } from 'react';
import {
  HOME_GALLERY_TITLE,
  HOME_PHOTO_TILE_HEIGHTS,
  HOME_PHOTO_TILE_WIDTH,
  HOME_PHOTOS,
} from '../data/homePhotos';
import { SiteImage } from './SiteMedia';

const SCROLL_STEP = 320;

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
  const stripRef = useRef<HTMLDivElement>(null);
  const count = HOME_PHOTOS.length;
  const showNav = count > 1;

  const scrollStrip = useCallback((direction: 'left' | 'right') => {
    const el = stripRef.current;
    if (!el) return;
    const delta = direction === 'left' ? -SCROLL_STEP : SCROLL_STEP;
    el.scrollBy({ left: delta, behavior: 'smooth' });
  }, []);

  return (
    <section
      id="property-gallery"
      className="home-photos home-scroll-target"
      aria-labelledby="property-gallery-heading"
    >
      <h2 id="property-gallery-heading" className="home-photos__title font-display">
        {HOME_GALLERY_TITLE}
      </h2>

      <div className="home-photos__carousel-wrap">
        <div className="home-photos__carousel-stage">
          {showNav ? (
            <>
              <button
                type="button"
                className="home-photos__nav home-photos__nav--strip home-photos__nav--prev"
                onClick={() => scrollStrip('left')}
                aria-label="Scroll gallery left"
              >
                <CarouselChevron direction="left" />
              </button>
              <button
                type="button"
                className="home-photos__nav home-photos__nav--strip home-photos__nav--next"
                onClick={() => scrollStrip('right')}
                aria-label="Scroll gallery right"
              >
                <CarouselChevron direction="right" />
              </button>
            </>
          ) : null}

          <div
            ref={stripRef}
            className="home-photos__strip-scroll"
            role="region"
            aria-roledescription="carousel"
            aria-label="Property photos"
          >
            <ul className="home-photos__strip">
              {HOME_PHOTOS.map((photo, i) => {
                const height =
                  HOME_PHOTO_TILE_HEIGHTS[i % HOME_PHOTO_TILE_HEIGHTS.length] ?? HOME_PHOTO_TILE_HEIGHTS[0];
                return (
                  <li
                    key={photo.src}
                    className="home-photos__tile"
                    style={{ width: HOME_PHOTO_TILE_WIDTH, height }}
                  >
                    <figure className="home-photos__item">
                      <SiteImage
                        src={photo.src}
                        alt={photo.alt}
                        className="home-photos__image"
                        loading={i < 4 ? 'eager' : 'lazy'}
                        decoding="async"
                        {...(i === 0 ? ({ fetchpriority: 'high' } as const) : {})}
                      />
                    </figure>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}