import { useEffect, useState } from 'react';

const INTERVAL_MS = 4000;

type Props = {
  photos: string[];
  cottageName: string;
};

export function CottageDetailHeroSlider({ photos, cottageName }: Props) {
  const [index, setIndex] = useState(0);
  const last = Math.max(0, photos.length - 1);

  useEffect(() => {
    setIndex(0);
  }, [photos]);

  useEffect(() => {
    if (photos.length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i >= last ? 0 : i + 1));
    }, INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [photos.length, last]);

  function goPrev() {
    setIndex((i) => (i <= 0 ? last : i - 1));
  }

  function goNext() {
    setIndex((i) => (i >= last ? 0 : i + 1));
  }

  if (photos.length === 0) return null;

  return (
    <section className="cottage-detail-hero" aria-label={`${cottageName} photos`} aria-roledescription="carousel">
      <div className="cottage-detail-hero__frame">
        {photos.map((src, i) => (
          <img
            key={src}
            src={src}
            alt={i === index ? `${cottageName} — photo ${i + 1}` : ''}
            className={`cottage-detail-hero__image transition-opacity duration-[1.2s] ease-in-out ${
              i === index ? 'opacity-100' : 'opacity-0'
            }`}
            loading={i === 0 ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={i === 0 ? 'high' : undefined}
            aria-hidden={i !== index}
          />
        ))}

        {photos.length > 1 && (
          <>
            <button
              type="button"
              className="reservations-room-photos__nav reservations-room-photos__nav--prev"
              onClick={goPrev}
              aria-label="Previous photo"
            >
              ‹
            </button>
            <button
              type="button"
              className="reservations-room-photos__nav reservations-room-photos__nav--next"
              onClick={goNext}
              aria-label="Next photo"
            >
              ›
            </button>
          </>
        )}
      </div>
    </section>
  );
}