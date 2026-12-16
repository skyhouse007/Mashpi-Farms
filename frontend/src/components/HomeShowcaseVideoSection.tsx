import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { HOME_SHOWCASE_SLIDES } from '../data/homeShowcaseSlides';
import { getExperienceBySlug } from '../data/farmExperiences';
import { MashpiInlineQueryForm } from './MashpiInlineQueryForm';
import { useInView } from '../hooks/useInView';
import { prefetchVideoPaths } from '../lib/videoPrefetch';
import { OptimizedBackgroundVideo } from './OptimizedBackgroundVideo';

const SLIDE_MS = 8000;
const SHOWCASE_PREFETCH_OPTS = { maxWidth: 1920, quality: 45 } as const;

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

export function HomeShowcaseVideoSection() {
  const formRegionId = useId();
  const formAnchorRef = useRef<HTMLDivElement>(null);
  const count = HOME_SHOWCASE_SLIDES.length;
  const [index, setIndex] = useState(0);
  const [autoKey, setAutoKey] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const { ref: carouselWrapRef, inView: carouselInView } = useInView<HTMLDivElement>({
    rootMargin: '120px 0px',
    threshold: 0.12,
    once: false,
  });

  const active = HOME_SHOWCASE_SLIDES[index];
  const experience = getExperienceBySlug(active.experienceSlug);

  useEffect(() => {
    setFormOpen(false);
  }, [index]);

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
    const next = HOME_SHOWCASE_SLIDES[(index + 1) % count]?.video;
    const prev = HOME_SHOWCASE_SLIDES[(index - 1 + count) % count]?.video;
    prefetchVideoPaths([next, prev].filter(Boolean) as string[], SHOWCASE_PREFETCH_OPTS);
  }, [index, count]);

  const openForm = () => {
    setFormOpen(true);
    window.requestAnimationFrame(() => {
      formAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const showNav = count > 1;

  return (
    <section
      id="farm-experiences"
      className="home-showcase-video home-scroll-target"
      aria-labelledby="farm-experiences-heading"
    >
      <div className="home-showcase-video__intro home-showcase-video__intro--book w-full">
        <div className="max-w-7xl mx-auto">
          <h2
            id="farm-experiences-heading"
            className="home-showcase-video__section-title m-0 text-center"
          >
            Curated Experiences & Offerings
          </h2>
        </div>
      </div>

      <div ref={carouselWrapRef} className="home-showcase-video__carousel-wrap">
        <div className="home-showcase-video__carousel-stage">
          <div
            className="home-showcase-video__carousel w-full overflow-hidden"
            role="region"
            aria-roledescription="carousel"
            aria-label="Curated offerings"
          >
            <ul
              className="home-showcase-video__track flex motion-reduce:transition-none"
              style={{ transform: `translateX(-${index * 100}%)` }}
              aria-live="polite"
            >
              {HOME_SHOWCASE_SLIDES.map((slide, slideIndex) => {
                const exp = getExperienceBySlug(slide.experienceSlug);
                if (!exp) return null;

                return (
                  <li
                    key={slide.experienceSlug}
                    className="home-showcase-video__slide"
                    aria-roledescription="slide"
                    aria-label={`${slideIndex + 1} of ${count}`}
                    aria-hidden={slideIndex !== index}
                  >
                    <div className="home-showcase-video__frame">
                      <OptimizedBackgroundVideo
                        videoPath={slide.video}
                        videoClassName="home-showcase-video__video absolute inset-0 h-full w-full object-cover object-center"
                        ariaLabel={slide.videoAriaLabel}
                        loadRootMargin="600px 0px"
                        pauseWhenOffscreen={false}
                        forceEngage={
                          carouselInView &&
                          (slideIndex === index || Math.abs(slideIndex - index) <= 1)
                        }
                        playWhen={carouselInView && slideIndex === index}
                        usePlaybackSlot={false}
                        maxWidth={1920}
                        quality={45}
                        layout="fill"
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {showNav ? (
            <>
              <button
                type="button"
                className="home-photos__nav home-photos__nav--overlay home-photos__nav--prev"
                onClick={goPrev}
                aria-label="Previous offering"
              >
                <CarouselChevron direction="left" />
              </button>
              <button
                type="button"
                className="home-photos__nav home-photos__nav--overlay home-photos__nav--next"
                onClick={goNext}
                aria-label="Next offering"
              >
                <CarouselChevron direction="right" />
              </button>
            </>
          ) : null}
        </div>

        {showNav ? (
          <div className="home-photos__dots mt-4" role="tablist" aria-label="Choose offering">
            {HOME_SHOWCASE_SLIDES.map((slide, i) => (
              <button
                key={slide.experienceSlug}
                type="button"
                className={`home-photos__dot${i === index ? ' home-photos__dot--active' : ''}`}
                onClick={() => {
                  setIndex(i);
                  setAutoKey((k) => k + 1);
                }}
                aria-label={`Show offering ${i + 1} of ${count}`}
                aria-current={i === index ? 'true' : undefined}
              />
            ))}
          </div>
        ) : null}
      </div>

      {experience ? (
        <div className="home-showcase-video__spotlight max-w-3xl mx-auto text-center">
          <h3 className="home-showcase-video__spotlight-title m-0">{experience.title}</h3>
          <p className="home-showcase-video__spotlight-copy mt-3">
            {experience.cardTeaser}
          </p>
          <p className="home-showcase-video__spotlight-copy mt-4">
            {experience.intro}
          </p>
          {!formOpen ? (
            <button
              type="button"
              className="farm-experiences-carousel__cta mt-6 inline-flex border-0 cursor-pointer"
              aria-expanded={false}
              aria-controls={formRegionId}
              onClick={openForm}
            >
              Get info
            </button>
          ) : null}
          <div ref={formAnchorRef} id={formRegionId}>
            {formOpen ? (
              <MashpiInlineQueryForm
                key={active.experienceSlug}
                title={active.formTitle}
                defaultMessage={active.defaultMessage}
                topicLabel={active.topicLabel}
              />
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}