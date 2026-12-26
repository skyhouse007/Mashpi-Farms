import { useCallback, useEffect, useRef } from 'react';
import { HOME_PAGE_FALLBACK } from '../data/homePageFallback';
import type { HomeGalleryPhoto } from '../types/homePage';
import { useInView } from '../hooks/useInView';
import { SiteImage } from './SiteMedia';

const AUTO_SLIDESHOW_MS = 3000;
const SCROLL_STEP_FALLBACK = 320;

function tileScrollStep(scrollRoot: HTMLElement): number {
  const tile = scrollRoot.querySelector<HTMLElement>('.home-photos__tile');
  const strip = scrollRoot.querySelector<HTMLElement>('.home-photos__strip');
  if (!tile) return SCROLL_STEP_FALLBACK;
  const gap = strip ? parseFloat(getComputedStyle(strip).columnGap || getComputedStyle(strip).gap || '0') : 0;
  return tile.getBoundingClientRect().width + (Number.isFinite(gap) ? gap : 0);
}

function CarouselChevron({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg
      className="experiences-slider__nav-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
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

type Props = {
  galleryTitle?: string;
  galleryPhotos?: HomeGalleryPhoto[];
  experiencesSectionTitle?: string;
};

export function HomePhotosSection({
  galleryTitle = HOME_PAGE_FALLBACK.galleryTitle,
  galleryPhotos = HOME_PAGE_FALLBACK.galleryPhotos,
  experiencesSectionTitle = HOME_PAGE_FALLBACK.experiencesSectionTitle,
}: Props) {
  const stripRef = useRef<HTMLDivElement>(null);
  const { ref: sectionRef, inView } = useInView<HTMLElement>({ threshold: 0.15, once: false });
  const count = galleryPhotos.length;
  const showNav = count > 1;
  const autoPausedRef = useRef(false);

  const scrollStrip = useCallback((direction: 'left' | 'right') => {
    const el = stripRef.current;
    if (!el) return;
    const step = tileScrollStep(el);
    const delta = direction === 'left' ? -step : step;
    el.scrollBy({ left: delta, behavior: 'smooth' });
  }, []);

  const advanceSlideshow = useCallback(() => {
    const el = stripRef.current;
    if (!el) return;
    const step = tileScrollStep(el);
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    if (el.scrollLeft >= maxScroll - 8) {
      el.scrollTo({ left: 0, behavior: motion });
    } else {
      el.scrollBy({ left: step, behavior: motion });
    }
  }, []);

  useEffect(() => {
    if (!showNav || !inView) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const el = stripRef.current;
    const pause = () => {
      autoPausedRef.current = true;
    };
    const resume = () => {
      autoPausedRef.current = false;
    };
    el?.addEventListener('pointerenter', pause);
    el?.addEventListener('pointerleave', resume);
    el?.addEventListener('focusin', pause);
    el?.addEventListener('focusout', resume);

    const timer = window.setInterval(() => {
      if (autoPausedRef.current) return;
      advanceSlideshow();
    }, AUTO_SLIDESHOW_MS);

    return () => {
      window.clearInterval(timer);
      el?.removeEventListener('pointerenter', pause);
      el?.removeEventListener('pointerleave', resume);
      el?.removeEventListener('focusin', pause);
      el?.removeEventListener('focusout', resume);
    };
  }, [advanceSlideshow, inView, showNav]);

  return (
    <section
      ref={sectionRef}
      id="property-gallery"
      className="home-photos home-scroll-target"
      aria-labelledby="property-gallery-heading"
    >
      <h2 id="property-gallery-heading" className="home-photos__title font-display">
        {galleryTitle}
      </h2>

      <div className="home-photos__carousel-wrap">
        <div className="home-photos__carousel-stage">
          <div
            ref={stripRef}
            className="home-photos__strip-scroll"
            role="region"
            aria-roledescription="carousel"
            aria-label="Property photos"
          >
            <ul className="home-photos__strip">
              {galleryPhotos.map((photo, i) => (
                  <li key={photo.src} className="home-photos__tile">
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
              ))}
            </ul>
          </div>
        </div>
      </div>

      {showNav ? (
        <div className="home-photos__nav-wrap">
          <div
            className="experiences-slider__nav experiences-slider__nav--copy"
            role="group"
            aria-label="Gallery photos navigation"
          >
            <button
              type="button"
              className="experiences-slider__nav-btn"
              onClick={() => scrollStrip('left')}
              aria-label="Scroll gallery left"
            >
              <CarouselChevron direction="left" />
            </button>
            <button
              type="button"
              className="experiences-slider__nav-btn"
              onClick={() => scrollStrip('right')}
              aria-label="Scroll gallery right"
            >
              <CarouselChevron direction="right" />
            </button>
          </div>
        </div>
      ) : null}

      <div className="home-photos__experiences-heading-wrap">
        <h2
          id="home-experiences-carousel-section-title"
          className="experiences-slider__section-title experiences-slider__section-title--mobile home-photos__experiences-heading"
        >
          {experiencesSectionTitle}
        </h2>
      </div>
    </section>
  );
}