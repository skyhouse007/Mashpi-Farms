import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Cottage } from '../types';
import { cottageDisplayName, resolveCottageHeroVideo } from '../data/cottagesFallback';
import { prefetchVideoPaths } from '../lib/videoPrefetch';
import { OptimizedBackgroundVideo } from './OptimizedBackgroundVideo';

const SLIDE_MS = 5000;
const COTTAGE_PREFETCH_OPTS = { maxWidth: 960, quality: 45 } as const;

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

function useVisibleCottageSlides() {
  const [visible, setVisible] = useState(3);

  useEffect(() => {
    const mqSm = window.matchMedia('(min-width: 640px)');
    const mqLg = window.matchMedia('(min-width: 1024px)');

    const update = () => {
      if (mqLg.matches) setVisible(3);
      else if (mqSm.matches) setVisible(2);
      else setVisible(1);
    };

    update();
    mqSm.addEventListener('change', update);
    mqLg.addEventListener('change', update);
    return () => {
      mqSm.removeEventListener('change', update);
      mqLg.removeEventListener('change', update);
    };
  }, []);

  return visible;
}

export function CottagesShowcase({ cottages }: { cottages: Cottage[] }) {
  const [index, setIndex] = useState(0);
  const [autoKey, setAutoKey] = useState(0);
  const visible = useVisibleCottageSlides();
  const count = cottages.length;
  const maxIndex = Math.max(0, count - visible);

  useEffect(() => {
    setIndex((i) => Math.min(i, maxIndex));
  }, [maxIndex]);

  const goNext = useCallback(() => {
    setIndex((i) => (i >= maxIndex ? 0 : i + 1));
    setAutoKey((k) => k + 1);
  }, [maxIndex]);

  const goPrev = useCallback(() => {
    setIndex((i) => (i <= 0 ? maxIndex : i - 1));
    setAutoKey((k) => k + 1);
  }, [maxIndex]);

  useEffect(() => {
    if (maxIndex <= 0) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const id = window.setInterval(() => {
      setIndex((i) => (i >= maxIndex ? 0 : i + 1));
    }, SLIDE_MS);

    return () => window.clearInterval(id);
  }, [maxIndex, autoKey]);

  useEffect(() => {
    prefetchVideoPaths(
      cottages.map((c) => resolveCottageHeroVideo(c)),
      COTTAGE_PREFETCH_OPTS,
    );
  }, [cottages]);

  useEffect(() => {
    const paths: string[] = [];
    for (let i = index; i <= index + visible && i < cottages.length; i++) {
      paths.push(resolveCottageHeroVideo(cottages[i]!));
    }
    prefetchVideoPaths(paths, COTTAGE_PREFETCH_OPTS);
  }, [index, visible, cottages]);

  const stepPercent = 100 / visible;
  const showNav = maxIndex > 0;

  return (
    <section
      id="cottages-showcase"
      className="cottages-showcase-section section-pad border-t border-sand-200 bg-white home-scroll-target"
      aria-labelledby="cottages-showcase-heading"
    >
      <div className="max-w-7xl mx-auto">
        <h2
          id="cottages-showcase-heading"
          className="cottages-showcase-section__heading section-heading mb-6 sm:mb-10 md:mb-12 text-center"
        >
          Cottages
        </h2>

        <div className="flex min-w-0 items-center gap-1.5 sm:gap-4">
          {showNav ? (
            <button
              type="button"
              className="cottages-showcase-carousel__nav h-10 w-10 shrink-0 sm:h-11 sm:w-11 md:h-12 md:w-12"
              onClick={goPrev}
              aria-label="Previous cottages"
            >
              <CarouselChevron direction="left" />
            </button>
          ) : (
            <span className="hidden w-10 shrink-0 sm:block sm:w-11 md:w-12" aria-hidden />
          )}

          <div
            className="cottages-showcase-carousel min-w-0 flex-1 overflow-hidden"
            style={{ ['--slides-visible' as string]: visible }}
            aria-roledescription="carousel"
            aria-label="Cottages"
          >
            <ul
              className="cottages-showcase-carousel__track flex motion-reduce:transition-none"
              style={{ transform: `translateX(-${index * stepPercent}%)` }}
              aria-live="polite"
            >
              {cottages.map((cottage, slideIndex) => {
                const heroVideo = resolveCottageHeroVideo(cottage);
                const inWindow =
                  slideIndex >= index && slideIndex < index + visible;
                const nearWindow =
                  slideIndex >= index - 1 && slideIndex < index + visible + 1;

                return (
                <li
                  key={cottage.slug}
                  className="cottages-showcase-carousel__slide"
                  aria-roledescription="slide"
                >
                  <article className="group mx-2 h-full">
                    <Link
                      to={`/cottages/${cottage.slug}`}
                      className="cottages-showcase-carousel__media block overflow-hidden"
                    >
                      <OptimizedBackgroundVideo
                        key={heroVideo}
                        videoPath={heroVideo}
                        videoClassName="cottages-showcase-carousel__video transition duration-700 group-hover:scale-[1.02]"
                        ariaLabel={`${cottage.name} at Mashpi Farms`}
                        priority={slideIndex === index}
                        loadRootMargin="600px 0px"
                        pauseWhenOffscreen={false}
                        forceEngage={nearWindow}
                        playWhen={inWindow}
                        usePlaybackSlot={false}
                        maxWidth={960}
                        quality={45}
                      />
                    </Link>
                    <h3 className="mt-5 text-center sm:text-left">
                      <Link
                        to={`/cottages/${cottage.slug}`}
                        className="cottages-showcase-section__title-link font-display text-2xl leading-snug sm:text-3xl line-clamp-2 transition-opacity"
                      >
                        {cottageDisplayName(cottage)}
                      </Link>
                    </h3>
                  </article>
                </li>
              );
              })}
            </ul>
          </div>

          {showNav ? (
            <button
              type="button"
              className="cottages-showcase-carousel__nav h-10 w-10 shrink-0 sm:h-11 sm:w-11 md:h-12 md:w-12"
              onClick={goNext}
              aria-label="Next cottages"
            >
              <CarouselChevron direction="right" />
            </button>
          ) : (
            <span className="hidden w-10 shrink-0 sm:block sm:w-11 md:w-12" aria-hidden />
          )}
        </div>
      </div>
    </section>
  );
}