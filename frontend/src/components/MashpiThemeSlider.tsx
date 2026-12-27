import { AnimatePresence, motion } from 'framer-motion';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type TouchEvent,
} from 'react';
import { SiteImage } from './SiteMedia';

export type MashpiThemeSlide = {
  src: string;
  alt: string;
  title: string;
  caption: string;
};

type Props = {
  slides: MashpiThemeSlide[];
  idPrefix: string;
  carouselLabel: string;
  gradedSrc: (sitePath: string) => string;
  onOpenLightbox: (src: string) => void;
};

const CARD_EASE: [number, number, number, number] = [0.65, 0, 0.35, 1];
const CARD_DURATION = 1.1;
const SWIPE_MIN_PX = 48;
/** Wider cards than home experiences carousel — fills resort section column. */
const CARD_WIDTH_RATIO = { desktop: 0.92, mobile: 0.98 } as const;
const BACK_CARD_X_RATIO = { desktop: 0.28, mobile: 0.05 } as const;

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

function ThemeSliderNav({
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
      aria-label={`Photo slider, slide ${currentIndex + 1} of ${total}`}
    >
      <button
        type="button"
        className="experiences-slider__nav-btn"
        onClick={onPrev}
        disabled={disabled}
        aria-label="Previous photo"
      >
        <CarouselArrow direction="left" />
      </button>
      <button
        type="button"
        className="experiences-slider__nav-btn"
        onClick={onNext}
        disabled={disabled}
        aria-label="Next photo"
      >
        <CarouselArrow direction="right" />
      </button>
    </div>
  );
}

export function MashpiThemeSlider({ slides, idPrefix, carouselLabel, gradedSrc, onOpenLightbox }: Props) {
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [targetIndex, setTargetIndex] = useState(0);
  const [phase, setPhase] = useState<'idle' | 'animating'>('idle');
  const [copyIndex, setCopyIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ w: 0, h: 0 });

  const mobile = useMediaQuery('(max-width: 1023px)');
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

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

  const layoutActive = phase === 'animating' ? targetIndex : index;
  const slide = slides[copyIndex] ?? slides[0];
  const titleId = `${idPrefix}-slide-title`;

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

  const onTouchStart = (e: TouchEvent) => {
    touchStartX.current = e.changedTouches[0]?.clientX ?? null;
  };

  const onTouchEnd = (e: TouchEvent) => {
    const start = touchStartX.current;
    touchStartX.current = null;
    if (start == null) return;
    const end = e.changedTouches[0]?.clientX ?? start;
    const dx = end - start;
    if (Math.abs(dx) < SWIPE_MIN_PX) return;
    if (dx < 0) goNext();
    else goPrev();
  };

  const shouldRenderCard = (slideIndex: number, offset: number) => {
    if (offset <= 1) return true;
    if (phase === 'animating' && slideIndex === index) return true;
    return false;
  };

  const cardTransition = reducedMotion
    ? { duration: 0.35, ease: 'easeInOut' as const }
    : { duration: CARD_DURATION, ease: CARD_EASE };

  if (!slide || count === 0) return null;

  return (
    <div
      className="experiences-slider experiences-slider--theme-embed"
      aria-roledescription="carousel"
      aria-label={carouselLabel}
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
                <h3 id={titleId} className="experiences-slider__slide-title font-display">
                  {slide.title}
                </h3>
                <p className="experiences-slider__description">{slide.caption}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          {count > 1 ? (
            <div className="experiences-slider__nav-wrap experiences-slider__nav-wrap--copy lg:hidden">
              <ThemeSliderNav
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
          <div ref={stageRef} className="experiences-slider__stage" aria-live="polite">
            {slides.map((item, slideIndex) => {
              const offset = slideOffset(slideIndex, layoutActive, count);
              if (!shouldRenderCard(slideIndex, offset)) return null;

              const cardW =
                stageSize.w > 0
                  ? stageSize.w * (mobile ? CARD_WIDTH_RATIO.mobile : CARD_WIDTH_RATIO.desktop)
                  : undefined;

              const openLightbox = () => {
                if (offset !== 0) return;
                onOpenLightbox(item.src);
              };

              return (
                <motion.div
                  key={item.src}
                  className={`experiences-slider__card ${cardRoleClass(offset)}`}
                  initial={false}
                  animate={cardMotion(offset, stageSize.w, stageSize.h, mobile, reducedMotion)}
                  transition={cardTransition}
                  style={{
                    width: cardW,
                    pointerEvents: offset <= 1 ? 'auto' : 'none',
                  }}
                >
                  <button
                    type="button"
                    className="experiences-slider__card-inner block h-full w-full cursor-pointer border-0 p-0 text-left"
                    onClick={openLightbox}
                    disabled={offset !== 0}
                    aria-label={
                      offset === 0
                        ? `View full size: ${item.alt}. Photo ${slideIndex + 1} of ${count}.`
                        : undefined
                    }
                    aria-hidden={offset !== 0}
                    tabIndex={offset === 0 ? 0 : -1}
                  >
                    <SiteImage
                      src={gradedSrc(item.src)}
                      alt={offset === 0 ? item.alt : ''}
                      className="experiences-slider__thumbnail"
                      loading={slideIndex === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                    />
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>

        {count > 1 ? (
          <div className="experiences-slider__nav-wrap hidden lg:flex">
            <ThemeSliderNav
              onPrev={goPrev}
              onNext={goNext}
              disabled={phase !== 'idle'}
              currentIndex={copyIndex}
              total={count}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}