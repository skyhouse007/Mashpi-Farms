import { useCallback, useEffect, useState } from 'react';
import { HOME_PAGE_FALLBACK } from '../data/homePageFallback';
import type { HomeShowcaseSlide } from '../types/homePage';
import { getExperienceBySlug } from '../data/farmExperiences';
import { useInView } from '../hooks/useInView';
import { prefetchVideoPaths } from '../lib/videoPrefetch';
import { OptimizedBackgroundVideo } from './OptimizedBackgroundVideo';

const SLIDE_MS = 8000;
const SHOWCASE_PREFETCH_OPTS = { maxWidth: 1920, quality: 45 } as const;

function CarouselChevron({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg
      className="home-showcase-video__nav-icon"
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

type Props = {
  sectionTitle?: string;
  sectionLead?: string;
  slides?: HomeShowcaseSlide[];
};

export function HomeShowcaseVideoSection({
  sectionTitle = HOME_PAGE_FALLBACK.showcaseSectionTitle,
  sectionLead = HOME_PAGE_FALLBACK.showcaseSectionLead,
  slides = HOME_PAGE_FALLBACK.showcaseSlides,
}: Props) {
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [autoKey, setAutoKey] = useState(0);
  const { ref: carouselWrapRef } = useInView<HTMLDivElement>({
    rootMargin: '120px 0px',
    threshold: 0.12,
    once: false,
  });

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

  useEffect(() => {
    if (count <= 1) return;
    const next = slides[(index + 1) % count]?.video;
    const prev = slides[(index - 1 + count) % count]?.video;
    prefetchVideoPaths([next, prev].filter(Boolean) as string[], SHOWCASE_PREFETCH_OPTS);
  }, [index, count, slides]);

  const showNav = count > 1;

  return (
    <section
      id="farm-experiences"
      className="home-showcase-video home-scroll-target"
      aria-labelledby="farm-experiences-heading"
    >
      <div className="home-showcase-video__inner">
        <div className="home-showcase-video__copy">
          <h2
            id="farm-experiences-heading"
            className="home-showcase-video__section-title m-0"
          >
            {sectionTitle}
          </h2>
          <p className="home-showcase-video__lead m-0">{sectionLead}</p>
        </div>

        <div ref={carouselWrapRef} className="home-showcase-video__carousel-wrap">
          <div className="home-showcase-video__carousel-stage">
            <div
              className="home-showcase-video__carousel overflow-hidden"
              role="region"
              aria-roledescription="carousel"
              aria-label="Curated offerings"
            >
              <ul
                className="home-showcase-video__track flex motion-reduce:transition-none"
                style={{
                  transform: `translateX(calc(-${index} * var(--home-showcase-slide-step)))`,
                }}
                aria-live="polite"
              >
                {slides.map((slide, slideIndex) => {
                  const exp = getExperienceBySlug(slide.experienceSlug);
                  if (!exp) return null;

                  return (
                    <li
                      key={slide.experienceSlug}
                      className="home-showcase-video__slide"
                      aria-roledescription="slide"
                      aria-label={`${exp.title}, ${slideIndex + 1} of ${count}`}
                      aria-hidden={slideIndex !== index}
                    >
                      <div className="home-showcase-video__frame">
                        <OptimizedBackgroundVideo
                          key={`${slide.experienceSlug}-${slideIndex === index ? 'active' : 'idle'}`}
                          videoPath={slide.video}
                          videoClassName="home-showcase-video__video absolute inset-0 h-full w-full object-cover object-center"
                          ariaLabel={slide.videoAriaLabel}
                          loadRootMargin="600px 0px"
                          pauseWhenOffscreen={false}
                          forceEngage={slideIndex === index || Math.abs(slideIndex - index) <= 1}
                          playWhen={slideIndex === index}
                          usePlaybackSlot={false}
                          maxWidth={1920}
                          quality={45}
                          layout="fill"
                        />
                        <div className="home-showcase-video__card-caption">
                          <h3 className="home-showcase-video__card-title m-0">{exp.title}</h3>
                          <p className="home-showcase-video__card-teaser m-0">{exp.cardTeaser}</p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {showNav ? (
            <div className="home-showcase-video__nav-wrap">
              <div
                className="home-showcase-video__nav-pair"
                role="group"
                aria-label="Farm experiences carousel navigation"
              >
                <button
                  type="button"
                  className="home-showcase-video__nav"
                  onClick={goPrev}
                  aria-label="Previous offering"
                >
                  <CarouselChevron direction="left" />
                </button>
                <button
                  type="button"
                  className="home-showcase-video__nav"
                  onClick={goNext}
                  aria-label="Next offering"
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