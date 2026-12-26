import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HOME_EXPERIENCES_SECTION_TITLE,
  LUXURY_REST_SLIDES,
  type LuxuryRestSlide,
} from '../data/luxuryRestSlides';
import { useInView } from '../hooks/useInView';
import { prefetchVideoPath, prefetchVideoPaths } from '../lib/videoPrefetch';
import { LuxuryRestVideo } from './LuxuryRestVideo';

const VIDEO_PREFETCH = { maxWidth: 960, quality: 42 } as const;
const TRANSITION_MS = 580;

type SlideTransition = {
  dir: 'next' | 'prev';
  from: number;
  to: number;
};

function CarouselChevron({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg
      className="home-experiences-spotlight__nav-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {direction === 'left' ? <path d="M14 6l-6 6 6 6" /> : <path d="M10 6l6 6-6 6" />}
    </svg>
  );
}

function mod(n: number, count: number) {
  return ((n % count) + count) % count;
}

function ExperienceCopy({ slide, titleId }: { slide: LuxuryRestSlide; titleId?: string }) {
  return (
    <>
      <h3 id={titleId} className="home-experiences-spotlight__slide-title">
        {slide.heading}
      </h3>
      <p className="home-experiences-spotlight__body">{slide.body}</p>
      <Link to={slide.detailsHref} className="home-experiences-spotlight__details">
        View details
      </Link>
    </>
  );
}

type StackPhase = 'idle' | 'exit' | 'enter';

function ExperienceMediaStack({
  slide,
  nextMidSrc,
  phase,
  dir,
  slideIndex,
  stackPreload,
  inView,
  playVideo,
}: {
  slide: LuxuryRestSlide;
  nextMidSrc: string;
  phase: StackPhase;
  dir?: 'next' | 'prev';
  slideIndex: number;
  stackPreload: boolean;
  inView: boolean;
  playVideo: boolean;
}) {
  const phaseClass =
    phase === 'idle'
      ? 'home-experiences-spotlight__stack--idle'
      : `home-experiences-spotlight__stack--${phase} home-experiences-spotlight__stack--${phase}-${dir}`;

  if (phase === 'exit') {
    return (
      <div className={`home-experiences-spotlight__stack ${phaseClass}`} aria-hidden>
        <div className="home-experiences-spotlight__stack-layer home-experiences-spotlight__stack-front home-experiences-spotlight__stack-front--exit-only">
          <LuxuryRestVideo
            videoPath={slide.video}
            ariaLabel={slide.ariaLabel}
            index={slideIndex}
            stackPreload={stackPreload}
            playWhen={false}
            layout="fill"
          />
        </div>
      </div>
    );
  }

  const promoteOnEnter = phase === 'enter' && dir === 'next';

  return (
    <div className={`home-experiences-spotlight__stack ${phaseClass}`}>
      {promoteOnEnter ? (
        <>
          <img
            className="home-experiences-spotlight__stack-layer home-experiences-spotlight__stack-layer--mid home-experiences-spotlight__stack-layer--promote"
            src={slide.stackImage}
            alt=""
            decoding="async"
          />
          <img
            className="home-experiences-spotlight__stack-layer home-experiences-spotlight__stack-layer--mid home-experiences-spotlight__stack-layer--incoming"
            src={nextMidSrc}
            alt=""
            decoding="async"
          />
        </>
      ) : (
        <img
          className="home-experiences-spotlight__stack-layer home-experiences-spotlight__stack-layer--mid"
          src={nextMidSrc}
          alt=""
          loading="lazy"
          decoding="async"
        />
      )}
      <div
        className={`home-experiences-spotlight__stack-layer home-experiences-spotlight__stack-front${
          phase === 'enter' ? ' home-experiences-spotlight__stack-front--enter' : ''
        }`}
      >
        <LuxuryRestVideo
          videoPath={slide.video}
          ariaLabel={slide.ariaLabel}
          index={slideIndex}
          stackPreload={stackPreload}
          playWhen={inView && playVideo}
          layout="fill"
        />
      </div>
    </div>
  );
}

/** Reference-style experiences row: copy + fanned stack with deck-shuffle transitions. */
export function HomeExperiencesSpotlightSection() {
  const count = LUXURY_REST_SLIDES.length;
  const [index, setIndex] = useState(0);
  const [transition, setTransition] = useState<SlideTransition | null>(null);
  const [stackPreload, setStackPreload] = useState(false);
  const { ref: inViewRef, inView } = useInView<HTMLElement>({ rootMargin: '400px 0px', threshold: 0.12 });

  const displayIndex = transition?.to ?? index;
  const displaySlide = LUXURY_REST_SLIDES[displayIndex]!;
  const nextMidSrc = LUXURY_REST_SLIDES[mod(displayIndex + 1, count)].stackImage;

  useEffect(() => {
    if (!inView) return;
    setStackPreload(true);
    prefetchVideoPaths(
      LUXURY_REST_SLIDES.map((s) => s.video),
      VIDEO_PREFETCH,
    );
  }, [inView]);

  useEffect(() => {
    const next = LUXURY_REST_SLIDES[mod(index + 1, count)];
    const prev = LUXURY_REST_SLIDES[mod(index - 1, count)];
    if (next) prefetchVideoPath(next.video, VIDEO_PREFETCH);
    if (prev) prefetchVideoPath(prev.video, VIDEO_PREFETCH);
  }, [index, count]);

  useEffect(() => {
    if (!transition) return;
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ms = reduceMotion ? 0 : TRANSITION_MS;
    const id = window.setTimeout(() => {
      setIndex(transition.to);
      setTransition(null);
    }, ms);
    return () => window.clearTimeout(id);
  }, [transition]);

  const beginTransition = useCallback(
    (dir: 'next' | 'prev') => {
      if (transition || count <= 1) return;
      const to = dir === 'next' ? mod(index + 1, count) : mod(index - 1, count);
      setTransition({ dir, from: index, to });
    },
    [count, index, transition],
  );

  const goPrev = useCallback(() => beginTransition('prev'), [beginTransition]);
  const goNext = useCallback(() => beginTransition('next'), [beginTransition]);

  const copyPhase = transition ? 'enter' : 'idle';
  const copyDir = transition?.dir;

  return (
    <section
      ref={inViewRef}
      id="home-experiences-carousel"
      className="home-experiences-spotlight home-scroll-target"
      aria-roledescription="carousel"
      aria-label={HOME_EXPERIENCES_SECTION_TITLE}
    >
      <div className="home-experiences-spotlight__inner">
        <div className="home-experiences-spotlight__copy">
          <h2 id="home-experiences-carousel-heading" className="home-experiences-spotlight__section-title">
            {HOME_EXPERIENCES_SECTION_TITLE}
          </h2>

          <div className="home-experiences-spotlight__copy-stage">
            {transition ? (
              <div
                className={`home-experiences-spotlight__copy-pane home-experiences-spotlight__copy-pane--exit home-experiences-spotlight__copy-pane--exit-${transition.dir}`}
                aria-hidden
              >
                <ExperienceCopy slide={LUXURY_REST_SLIDES[transition.from]!} titleId={undefined} />
              </div>
            ) : null}
            <div
              className={`home-experiences-spotlight__copy-pane home-experiences-spotlight__copy-pane--${copyPhase}${
                copyDir ? ` home-experiences-spotlight__copy-pane--${copyPhase}-${copyDir}` : ''
              }`}
              aria-labelledby="home-experiences-carousel-title"
            >
              <ExperienceCopy slide={displaySlide} titleId="home-experiences-carousel-title" />
            </div>
          </div>

          {count > 1 ? (
            <div className="home-experiences-spotlight__nav" aria-label="Choose experience">
              <button
                type="button"
                className="home-experiences-spotlight__nav-btn"
                onClick={goPrev}
                disabled={!!transition}
                aria-label="Previous experience"
              >
                <CarouselChevron direction="left" />
              </button>
              <button
                type="button"
                className="home-experiences-spotlight__nav-btn"
                onClick={goNext}
                disabled={!!transition}
                aria-label="Next experience"
              >
                <CarouselChevron direction="right" />
              </button>
            </div>
          ) : null}
        </div>

        <div className="home-experiences-spotlight__media" aria-label={displaySlide.ariaLabel}>
          <div className="home-experiences-spotlight__stack-stage">
            {transition ? (
              <ExperienceMediaStack
                slide={LUXURY_REST_SLIDES[transition.from]!}
                nextMidSrc=""
                phase="exit"
                dir={transition.dir}
                slideIndex={transition.from}
                stackPreload={stackPreload}
                inView={inView}
                playVideo={false}
              />
            ) : null}
            <ExperienceMediaStack
              slide={displaySlide}
              nextMidSrc={nextMidSrc}
              phase={transition ? 'enter' : 'idle'}
              dir={transition?.dir}
              slideIndex={displayIndex}
              stackPreload={stackPreload}
              inView={inView}
              playVideo={!transition}
            />
          </div>
        </div>
      </div>
    </section>
  );
}