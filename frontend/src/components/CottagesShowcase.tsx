import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Cottage } from '../types';
import { cottageDisplayName, normalizeCottage, resolveCottageHeroVideo } from '../data/cottagesFallback';
import { prefetchVideoPaths } from '../lib/videoPrefetch';
import { OptimizedBackgroundVideo } from './OptimizedBackgroundVideo';

const SLIDE_MS = 5000;
const COTTAGE_PREFETCH_OPTS = { maxWidth: 960, quality: 45 } as const;

function CarouselChevron({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg
      className="cottages-showcase-carousel__nav-icon"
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
  const showcaseCottages = useMemo(() => cottages.map((c) => normalizeCottage(c)), [cottages]);
  const [index, setIndex] = useState(0);
  const [autoKey, setAutoKey] = useState(0);
  const visible = useVisibleCottageSlides();
  const count = showcaseCottages.length;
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
      showcaseCottages.map((c) => resolveCottageHeroVideo(c)),
      COTTAGE_PREFETCH_OPTS,
    );
  }, [showcaseCottages]);

  useEffect(() => {
    const paths: string[] = [];
    for (let i = index; i <= index + visible && i < showcaseCottages.length; i++) {
      paths.push(resolveCottageHeroVideo(showcaseCottages[i]!));
    }
    prefetchVideoPaths(paths, COTTAGE_PREFETCH_OPTS);
  }, [index, visible, showcaseCottages]);

  const stepPercent = 100 / visible;
  const showNav = maxIndex > 0;

  return (
    <section
      id="cottages-showcase"
      className="cottages-showcase-section section-pad bg-white home-scroll-target"
      aria-labelledby="cottages-showcase-heading"
    >
      <div className="max-w-7xl mx-auto">
        <h2
          id="cottages-showcase-heading"
          className="cottages-showcase-section__heading section-heading mb-6 sm:mb-10 md:mb-12"
        >
          Cottages
        </h2>

        <div className="cottages-showcase-carousel__layout min-w-0">
          <div
            className="cottages-showcase-carousel overflow-hidden"
            style={{ ['--slides-visible' as string]: visible }}
            aria-roledescription="carousel"
            aria-label="Cottages"
          >
            <ul
              className="cottages-showcase-carousel__track flex motion-reduce:transition-none"
              style={{ transform: `translateX(-${index * stepPercent}%)` }}
              aria-live="polite"
            >
              {showcaseCottages.map((cottage, slideIndex) => {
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
                      <span className="cottages-showcase-carousel__caption">
                        <span className="cottages-showcase-carousel__title font-display">
                          {cottageDisplayName(cottage)}
                        </span>
                      </span>
                    </Link>
                  </article>
                </li>
              );
              })}
            </ul>
          </div>

          {showNav ? (
            <div className="cottages-showcase-carousel__nav-wrap">
              <div
                className="cottages-showcase-carousel__nav-pair"
                role="group"
                aria-label="Cottages carousel navigation"
              >
                <button
                  type="button"
                  className="cottages-showcase-carousel__nav"
                  onClick={goPrev}
                  aria-label="Previous cottages"
                >
                  <CarouselChevron direction="left" />
                </button>
                <button
                  type="button"
                  className="cottages-showcase-carousel__nav"
                  onClick={goNext}
                  aria-label="Next cottages"
                >
                  <CarouselChevron direction="right" />
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}