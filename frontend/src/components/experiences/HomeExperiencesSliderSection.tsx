import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  HOME_EXPERIENCES_SLIDES,
  HOME_EXPERIENCES_SLIDER_TITLE,
} from '../../data/homeExperiencesSlider';
import { preloadExperiencePosters } from '../../lib/experienceSliderPoster';
import { useInView } from '../../hooks/useInView';
import {
  ExperienceSliderVideoCard,
  type ExperienceStackRole,
} from './ExperienceSliderVideoCard';

const CARD_EASE: [number, number, number, number] = [0.65, 0, 0.35, 1];
const CARD_DURATION = 1.1;
const SWIPE_MIN_PX = 48;
/** Share of stage width per video card (desktop / mobile). */
const CARD_WIDTH_RATIO = { desktop: 0.74, mobile: 0.96 } as const;
const BACK_CARD_X_RATIO = { desktop: 0.34, mobile: 0.06 } as const;

function mod(n: number, count: number) {
  return ((n % count) + count) % count;
}

function slideOffset(slideIndex: number, activeIndex: number, count: number) {
  return mod(slideIndex - activeIndex, count);
}

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    setMatches(mq.matches);
    const onChange = () => setMatches(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

function cardMotion(
  offset: number,
  stageW: number,
  stageH: number,
  mobile: boolean,
  reducedMotion: boolean,
) {
  const frontY = stageH * (mobile ? 0.05 : 0.13);
  const backX = stageW * (mobile ? BACK_CARD_X_RATIO.mobile : BACK_CARD_X_RATIO.desktop);
  const frontX = stageW * (mobile ? 0.02 : 0.15);

  if (reducedMotion) {
    return {
      x: frontX,
      y: offset === 1 ? 0 : frontY,
      opacity: offset <= 1 ? 1 : 0,
    };
  }

  if (offset === 0) {
    return { x: frontX, y: frontY, opacity: 1 };
  }
  if (offset === 1) {
    return { x: backX, y: 0, opacity: 1 };
  }
  return { x: backX, y: 0, opacity: 0 };
}

function cardRoleClass(offset: number) {
  if (offset === 0) return 'experiences-slider__card--front';
  if (offset === 1) return 'experiences-slider__card--back';
  return 'experiences-slider__card--hidden';
}

function CarouselArrow({ direction }: { direction: 'left' | 'right' }) {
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
      {direction === 'left' ? <path d="M14 6l-6 6 6 6" /> : <path d="M10 6l6 6-6 6" />}
    </svg>
  );
}

function ExperienceSliderNav({
  onPrev,
  onNext,
  disabled,
  currentIndex,
  total,
}: {
  onPrev: () => void;
  onNext: () => void;
  disabled: boolean;
  currentIndex: number;
  total: number;
}) {
  return (
    <div
      className="experiences-slider__nav experiences-slider__nav--copy"
      role="group"
      aria-label={`Choose experience, slide ${currentIndex + 1} of ${total}`}
    >
      <button
        type="button"
        className="experiences-slider__nav-btn"
        onClick={onPrev}
        disabled={disabled}
        aria-label="Previous experience"
      >
        <CarouselArrow direction="left" />
      </button>
      <button
        type="button"
        className="experiences-slider__nav-btn"
        onClick={onNext}
        disabled={disabled}
        aria-label="Next experience"
      >
        <CarouselArrow direction="right" />
      </button>
    </div>
  );
}

export function HomeExperiencesSliderSection() {
  const count = HOME_EXPERIENCES_SLIDES.length;
  const [index, setIndex] = useState(0);
  const [targetIndex, setTargetIndex] = useState(0);
  const [phase, setPhase] = useState<'idle' | 'animating'>('idle');
  const [copyIndex, setCopyIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ w: 0, h: 0 });

  const mobile = useMediaQuery('(max-width: 767px)');
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const { ref: sectionRef, inView } = useInView<HTMLElement>({ threshold: 0.2, rootMargin: '0px' });

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      setStageSize({ w: rect.width, h: rect.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [mobile]);

  useEffect(() => {
    if (!inView) return;
    preloadExperiencePosters(HOME_EXPERIENCES_SLIDES, index);
  }, [index, inView]);

  const layoutActive = phase === 'animating' ? targetIndex : index;
  const slide = HOME_EXPERIENCES_SLIDES[copyIndex]!;

  const beginTransition = useCallback(
    (dir: 'next' | 'prev') => {
      if (phase !== 'idle' || count <= 1) return;
      const to = dir === 'next' ? mod(index + 1, count) : mod(index - 1, count);
      setTargetIndex(to);
      setPhase('animating');

      if (reducedMotion) {
        setCopyIndex(to);
        window.setTimeout(() => {
          setIndex(to);
          setPhase('idle');
        }, 350);
        return;
      }

      window.setTimeout(() => setCopyIndex(to), 200);

      window.setTimeout(() => {
        setIndex(to);
        setPhase('idle');
      }, CARD_DURATION * 1000);
    },
    [count, index, phase, reducedMotion],
  );

  const goNext = useCallback(() => beginTransition('next'), [beginTransition]);
  const goPrev = useCallback(() => beginTransition('prev'), [beginTransition]);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    }
  };

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.changedTouches[0]?.clientX ?? null;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartX.current;
    touchStartX.current = null;
    if (start == null) return;
    const end = e.changedTouches[0]?.clientX ?? start;
    const dx = end - start;
    if (Math.abs(dx) < SWIPE_MIN_PX) return;
    if (dx < 0) goNext();
    else goPrev();
  };

  const playingIndex =
    phase === 'animating' ? targetIndex : index;

  const shouldLoadVideo = (slideIndex: number) => {
    const o = slideOffset(slideIndex, layoutActive, count);
    if (o === 0 || o === 1) return true;
    if (phase === 'animating' && slideIndex === index) return true;
    return false;
  };

  const cardTransition = reducedMotion
    ? { duration: 0.35, ease: 'easeInOut' as const }
    : { duration: CARD_DURATION, ease: CARD_EASE };

  return (
    <section
      ref={sectionRef}
      id="home-experiences-carousel"
      className="experiences-slider home-scroll-target"
      aria-roledescription="carousel"
      aria-label={HOME_EXPERIENCES_SLIDER_TITLE}
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      <div className="experiences-slider__inner">
        <div className="experiences-slider__copy">
          <div className="experiences-slider__copy-frame" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={copyIndex}
                className="experiences-slider__copy-body"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: reducedMotion ? 0.15 : 0.2 } }}
                transition={{ duration: reducedMotion ? 0.2 : 0.6, delay: reducedMotion ? 0 : 0.05 }}
              >
                <h2
                  id="home-experiences-carousel-heading"
                  className="experiences-slider__slide-title font-display"
                >
                  {slide.title}
                </h2>
                <p className="experiences-slider__description">{slide.description}</p>
                <Link to={slide.link} className="experiences-slider__details">
                  View details
                </Link>
              </motion.div>
            </AnimatePresence>
          </div>

          {count > 1 ? (
            <div className="experiences-slider__nav-wrap experiences-slider__nav-wrap--copy">
              <ExperienceSliderNav
                onPrev={goPrev}
                onNext={goNext}
                disabled={phase !== 'idle'}
                currentIndex={copyIndex}
                total={count}
              />
            </div>
          ) : null}
        </div>

        <div
          className="experiences-slider__cards-col"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <h2 className="experiences-slider__section-title experiences-slider__section-title--mobile">
            {HOME_EXPERIENCES_SLIDER_TITLE}
          </h2>
          <div ref={stageRef} className="experiences-slider__stage" aria-live="polite">
            {HOME_EXPERIENCES_SLIDES.map((item, slideIndex) => {
              const offset = slideOffset(slideIndex, layoutActive, count);
              const load = shouldLoadVideo(slideIndex);
              const play =
                inView &&
                !reducedMotion &&
                slideIndex === playingIndex;
              const preloadLevel: 'none' | 'metadata' =
                offset === 0 || offset === 1 ? 'metadata' : 'none';
              const stackRole: ExperienceStackRole =
                offset === 0 ? 'front' : offset === 1 ? 'back' : 'other';
              const cardW =
                stageSize.w > 0
                  ? stageSize.w * (mobile ? CARD_WIDTH_RATIO.mobile : CARD_WIDTH_RATIO.desktop)
                  : undefined;

              return (
                <motion.div
                  key={item.id}
                  className={`experiences-slider__card ${cardRoleClass(offset)}`}
                  initial={false}
                  animate={cardMotion(
                    offset,
                    stageSize.w,
                    stageSize.h,
                    mobile,
                    reducedMotion,
                  )}
                  transition={cardTransition}
                  style={{
                    width: cardW,
                    pointerEvents: offset <= 1 ? 'auto' : 'none',
                  }}
                >
                  <ExperienceSliderVideoCard
                    slide={item}
                    stackRole={stackRole}
                    shouldAttachVideo={load && inView}
                    videoPreload={preloadLevel}
                    shouldPlay={!!play}
                  />
                </motion.div>
              );
            })}
          </div>
        </div>

        {count > 1 ? (
          <div className="experiences-slider__nav-wrap experiences-slider__nav-wrap--stage">
            <ExperienceSliderNav
              onPrev={goPrev}
              onNext={goNext}
              disabled={phase !== 'idle'}
              currentIndex={copyIndex}
              total={count}
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}