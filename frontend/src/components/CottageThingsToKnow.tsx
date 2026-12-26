import type { ReactNode } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useInView } from '../hooks/useInView';
import type { Cottage } from '../types';
import { formatCheckTimeAirbnb } from '../lib/formatCheckTime';
import { CottageThingsToKnowModals, type ThingsToKnowModalId } from './CottageThingsToKnowModals';

type Props = {
  cottage: Cottage;
  className?: string;
};

type ThingsCard = {
  id: string;
  icon: ReactNode;
  heading: string;
  text: string;
  modal: ThingsToKnowModalId | null;
};

function ThingsEmojiIcon({ glyph }: { glyph: string }) {
  return (
    <span className="cottage-things-to-know__emoji" aria-hidden>
      {glyph}
    </span>
  );
}

function ThingsSafetyIcon() {
  return (
    <span className="cottage-things-to-know__safety-badge" aria-hidden>
      <ShieldCheck className="h-[18px] w-[18px]" strokeWidth={2.25} />
    </span>
  );
}

const THINGS_SLIDE_MS = 3000;

function useThingsCarouselEnabled() {
  const [enabled, setEnabled] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(max-width: 1023px)').matches;
  });

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const update = () => setEnabled(mq.matches);
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return enabled;
}

export function CottageThingsToKnow({ cottage, className = '' }: Props) {
  const [openModal, setOpenModal] = useState<ThingsToKnowModalId | null>(null);
  const [slideIndex, setSlideIndex] = useState(0);
  const carouselEnabled = useThingsCarouselEnabled();
  const { ref: sectionInViewRef, inView } = useInView<HTMLElement>({
    threshold: 0.1,
    once: false,
  });
  const carouselRef = useRef<HTMLDivElement>(null);
  const slidePausedRef = useRef(false);
  const openModalRef = useRef(openModal);
  openModalRef.current = openModal;
  const checkOut = formatCheckTimeAirbnb(cottage.checkOutTime || '11:00');
  const checkIn = formatCheckTimeAirbnb(cottage.checkInTime || '14:00');

  const items: ThingsCard[] = [
    {
      id: 'check-in',
      icon: <ThingsEmojiIcon glyph="🚪" />,
      heading: `Check-in: ${checkIn}`,
      text: `Check out before ${checkOut}, on-site Mashpi team for check-in.`,
      modal: null,
    },
    {
      id: 'house-rules',
      icon: <ThingsEmojiIcon glyph="📋" />,
      heading: 'House rules',
      text: 'Review these details for a smooth stay.',
      modal: 'house-rules',
    },
    {
      id: 'safety',
      icon: <ThingsSafetyIcon />,
      heading: 'Safety & property',
      text: 'No smoke alarm, no carbon monoxide alarm, exterior security cameras on property.',
      modal: 'safety',
    },
    {
      id: 'cancellation',
      icon: <ThingsEmojiIcon glyph="📅" />,
      heading:
        'Cancel 15+ days before arrival for an 18% fee. Within 24 hours of arrival, the full amount is charged.',
      text: 'Review Mashpi\u2019s full policy for details.',
      modal: 'cancellation',
    },
  ];

  const slideCount = items.length;

  const advanceSlide = useCallback(() => {
    setSlideIndex((i) => (i + 1) % slideCount);
  }, [slideCount]);

  useEffect(() => {
    setSlideIndex(0);
  }, [cottage.slug]);

  useEffect(() => {
    if (!carouselEnabled || slideCount <= 1) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const root = carouselRef.current;
    const pause = () => {
      slidePausedRef.current = true;
    };
    const resume = () => {
      slidePausedRef.current = false;
    };
    root?.addEventListener('pointerenter', pause);
    root?.addEventListener('pointerleave', resume);

    const timer = window.setInterval(() => {
      if (!inView || slidePausedRef.current || openModalRef.current) return;
      advanceSlide();
    }, THINGS_SLIDE_MS);

    return () => {
      window.clearInterval(timer);
      root?.removeEventListener('pointerenter', pause);
      root?.removeEventListener('pointerleave', resume);
    };
  }, [advanceSlide, carouselEnabled, inView, slideCount]);

  return (
    <section
      ref={sectionInViewRef}
      className={`cottage-things-to-know${className ? ` ${className}` : ''}`}
      aria-labelledby="cottage-things-heading"
    >
      <h2 id="cottage-things-heading" className="cottage-things-to-know__title">
        Things to know
      </h2>
      <div
        ref={carouselRef}
        className={`cottage-things-to-know__carousel${carouselEnabled ? ' cottage-things-to-know__carousel--active' : ''}`}
        role="region"
        aria-roledescription={carouselEnabled ? 'carousel' : undefined}
        aria-label="Things to know"
      >
        <div
          className="cottage-things-to-know__grid"
          aria-live={carouselEnabled ? 'polite' : undefined}
        >
          <div
            className="cottage-things-to-know__track"
            style={
              carouselEnabled
                ? { transform: `translate3d(-${slideIndex * 100}%, 0, 0)` }
                : undefined
            }
          >
          {items.map((item, i) => (
            <div
              key={item.id}
              className="cottage-things-to-know__card"
              aria-hidden={carouselEnabled ? i !== slideIndex : undefined}
            >
              <div className="cottage-things-to-know__icon">{item.icon}</div>
              <h3 className="cottage-things-to-know__heading">{item.heading}</h3>
              <p className="cottage-things-to-know__text">{item.text}</p>
              {item.modal ? (
                <button type="button" className="cottage-things-to-know__more" onClick={() => setOpenModal(item.modal)}>
                  Show more
                </button>
              ) : null}
            </div>
          ))}
          </div>
        </div>
      </div>

      <CottageThingsToKnowModals openId={openModal} onClose={() => setOpenModal(null)} cottage={cottage} />
    </section>
  );
}