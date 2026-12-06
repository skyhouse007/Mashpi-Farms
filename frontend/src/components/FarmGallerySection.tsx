import { useRef } from 'react';
import { FARM_GALLERY } from '../data/farmGallery';

function ChevronLeft() {
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
}

export function FarmGallerySection() {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('figure');
    const step = card ? card.offsetWidth + 16 : el.clientWidth * 0.75;
    el.scrollBy({ left: direction === 'left' ? -step : step, behavior: 'smooth' });
  };

  return (
    <section
      className="section-pad max-w-7xl mx-auto bg-sand-50 border-t border-sand-200"
      aria-labelledby="farm-gallery-heading"
    >
      <h2 id="farm-gallery-heading" className="section-heading mb-6 sm:mb-10 md:mb-12">
        Gallery
      </h2>

      <div className="relative -mx-4 px-4 sm:mx-0 sm:px-0">
        <button
          type="button"
          onClick={() => scroll('left')}
          className="absolute left-2 sm:left-0 md:left-2 top-[38%] z-10 flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border border-sand-200 bg-white/95 text-forest-800 shadow-md transition hover:bg-white"
          aria-label="Scroll gallery left"
        >
          <ChevronLeft />
        </button>
        <button
          type="button"
          onClick={() => scroll('right')}
          className="absolute right-2 sm:right-0 md:right-2 top-[38%] z-10 flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border border-sand-200 bg-white/95 text-forest-800 shadow-md transition hover:bg-white"
          aria-label="Scroll gallery right"
        >
          <ChevronRight />
        </button>

        <div
          ref={scrollRef}
          className="flex gap-4 sm:gap-6 md:gap-8 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-2 px-10 sm:px-12 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {FARM_GALLERY.map((img) => (
            <figure
              key={img.src}
              className="group shrink-0 snap-start w-[min(68vw,260px)] sm:w-[280px] md:w-[min(28vw,320px)]"
            >
              <img
                src={img.src}
                alt={img.alt}
                loading="lazy"
                className="aspect-[3/4] w-full object-cover shadow-md transition duration-700 group-hover:scale-[1.02]"
              />
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}