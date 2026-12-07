import { useEffect, useState } from 'react';

const SLIDES = [
  { src: '/hero/slide-1.jpg?v=2', alt: 'Tree-lined lawns at Mashpi Farms' },
  { src: '/hero/slide-2.png?v=2', alt: 'Cottage wrapped in greenery at Mashpi Farms' },
  { src: '/hero/slide-3.jpg?v=2', alt: 'Pool and gardens at Mashpi Farms' },
  { src: '/hero/slide-4.jpg?v=2', alt: 'Nature walk through Mashpi Farms' },
];

const INTERVAL_MS = 6000;

export function HeroSlideshow() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % SLIDES.length);
    }, INTERVAL_MS);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden">
      {SLIDES.map((slide, i) => (
        <img
          key={slide.src}
          src={slide.src}
          alt={i === index ? slide.alt : ''}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-[1.4s] ease-in-out ${
            i === index ? 'opacity-100' : 'opacity-0'
          }`}
          loading={i === 0 ? 'eager' : 'lazy'}
        />
      ))}

      <div className="absolute bottom-6 md:bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-20 pointer-events-auto">
        {SLIDES.map((_, i) => (
          <button
            key={SLIDES[i].src}
            type="button"
            aria-label={`Show slide ${i + 1}`}
            onClick={() => setIndex(i)}
            className={`h-2 rounded-full transition-all ${
              i === index ? 'w-8 bg-sand-50' : 'w-2 bg-sand-50/50 hover:bg-sand-50/80'
            }`}
          />
        ))}
      </div>
    </div>
  );
}