import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FARM_EXPERIENCES } from '../data/farmExperiences';

const SLIDE_MS = 4000;

function CarouselChevron({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg
      className="w-5 h-5 sm:w-6 sm:h-6"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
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

function useVisibleExperienceSlides() {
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

export function FarmExperiencesSection() {
  const [index, setIndex] = useState(0);
  const [autoKey, setAutoKey] = useState(0);
  const visible = useVisibleExperienceSlides();
  const count = FARM_EXPERIENCES.length;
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

  const stepPercent = 100 / visible;
  const showNav = maxIndex > 0;

  return (
    <section
      id="farm-experiences"
      className="farm-experiences-section section-pad border-t border-sand-200 bg-white home-scroll-target"
      aria-labelledby="farm-experiences-heading"
    >
      <div className="max-w-7xl mx-auto">
        <h2
          id="farm-experiences-heading"
          className="farm-experiences-section__heading section-heading mb-6 sm:mb-10 md:mb-12 text-center"
        >
          Services
        </h2>

        <div className="flex items-center gap-2 sm:gap-4">
          {showNav && (
            <button
              type="button"
              className="farm-experiences-carousel__nav shrink-0"
              onClick={goPrev}
              aria-label="Previous experiences"
            >
              <CarouselChevron direction="left" />
            </button>
          )}

          <div
            className="farm-experiences-carousel min-w-0 flex-1 overflow-hidden -mx-2"
            style={{ ['--slides-visible' as string]: visible }}
            aria-roledescription="carousel"
            aria-label="Farm experiences"
          >
            <ul
              className="farm-experiences-carousel__track flex motion-reduce:transition-none"
              style={{ transform: `translateX(-${index * stepPercent}%)` }}
              aria-live="polite"
            >
              {FARM_EXPERIENCES.map((exp) => (
                <li key={exp.slug} className="farm-experiences-carousel__slide" aria-roledescription="slide">
                  <Link
                    to={`/experiences/${exp.slug}`}
                    className="group mx-2 flex h-full flex-col overflow-hidden rounded-2xl bg-white transition-shadow hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
                  >
                    <div className="aspect-[3/4] sm:aspect-[4/5] overflow-hidden bg-sand-200">
                      <img
                        src={exp.heroImage}
                        alt=""
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                    <div className="farm-experiences-carousel__caption flex flex-col flex-1 p-4 sm:p-5 min-w-0 text-left">
                      <h3 className="farm-experiences-section__title-link font-display text-2xl font-normal leading-snug sm:text-3xl line-clamp-2 transition-opacity group-hover:opacity-85">
                        {exp.title}
                      </h3>
                      <p className="mt-2 text-sm sm:text-base font-light leading-relaxed line-clamp-3 text-forest-600">
                        {exp.cardTeaser}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {showNav && (
            <button
              type="button"
              className="farm-experiences-carousel__nav shrink-0"
              onClick={goNext}
              aria-label="Next experiences"
            >
              <CarouselChevron direction="right" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}