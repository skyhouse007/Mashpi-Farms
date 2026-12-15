import { useEffect, useState } from 'react';
import { HOME_BRAND_SLIDESHOW, HOME_BRAND_SLIDESHOW_MS } from '../data/homeBrandSlideshow';
import { SiteImage } from './SiteMedia';

export function HomeBrandSlideshowSection() {
  const [index, setIndex] = useState(0);
  const count = HOME_BRAND_SLIDESHOW.length;

  useEffect(() => {
    if (count < 2) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % count);
    }, HOME_BRAND_SLIDESHOW_MS);

    return () => window.clearInterval(id);
  }, [count]);

  return (
    <section
      className="home-brand-slideshow"
      aria-label="Life at Mashpi Farms"
      aria-roledescription="carousel"
    >
      <div className="home-brand-slideshow__frame">
        {HOME_BRAND_SLIDESHOW.map((slide, i) => (
          <SiteImage
            key={slide.src}
            src={slide.src}
            alt={slide.alt}
            className={`home-brand-slideshow__image${i === index ? ' home-brand-slideshow__image--active' : ''}`}
            loading="eager"
            decoding="async"
            aria-hidden={i !== index}
          />
        ))}
      </div>
      {count > 1 && (
        <div className="home-brand-slideshow__dots" aria-hidden>
          {HOME_BRAND_SLIDESHOW.map((slide, i) => (
            <span
              key={slide.src}
              className={`home-brand-slideshow__dot${i === index ? ' home-brand-slideshow__dot--active' : ''}`}
            />
          ))}
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        Slide {index + 1} of {count}: {HOME_BRAND_SLIDESHOW[index]?.alt}
      </p>
    </section>
  );
}