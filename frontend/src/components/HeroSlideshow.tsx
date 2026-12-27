import { useEffect, useState, type ReactNode } from 'react';
import type { MashpiViewerPhoto } from '../data/mashpiResortViewerPhotos';
import { viewerPhotoIdentityKey } from '../data/mashpiResortViewerPhotos';
import { OptimizedBackgroundVideo } from './OptimizedBackgroundVideo';
import { SiteImage } from './SiteMedia';

const HERO_SLIDESHOW_INTERVAL_MS = 3000;

type Props = {
  children?: ReactNode;
  videoPath?: string;
  ariaLabel?: string;
  /** When set, cycles full-bleed stills instead of background video. */
  photos?: MashpiViewerPhoto[];
  slideIntervalMs?: number;
};

export function HeroSlideshow({
  children,
  videoPath = '/hero/hero-fresh.mov',
  ariaLabel = 'Mashpi Farms cottage amid greenery',
  photos,
  slideIntervalMs = HERO_SLIDESHOW_INTERVAL_MS,
}: Props) {
  const slides = photos ?? [];
  const usePhotoSlideshow = slides.length > 0;
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!usePhotoSlideshow || slides.length <= 1 || slideIntervalMs <= 0) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;

    const id = window.setInterval(() => {
      setActiveIndex((i) => (i + 1) % slides.length);
    }, slideIntervalMs);
    return () => window.clearInterval(id);
  }, [usePhotoSlideshow, slides.length, slideIntervalMs]);

  const sectionClass = usePhotoSlideshow
    ? 'home-hero-slideshow relative w-full max-w-full overflow-hidden bg-forest-950'
    : 'relative w-full min-h-[100svh] h-[100svh] max-w-full overflow-hidden bg-forest-950';

  return (
    <section className={sectionClass} aria-label="Mashpi Farms estate photos">
      {usePhotoSlideshow ? (
        <div className="absolute inset-0">
          {slides.map((photo, index) => (
            <SiteImage
              key={`${viewerPhotoIdentityKey(photo.src)}-${index}`}
              src={photo.src}
              alt={index === activeIndex ? photo.alt : ''}
              aria-hidden={index !== activeIndex}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out motion-reduce:transition-none ${
                index === activeIndex ? 'opacity-100' : 'opacity-0'
              }`}
              loading={index === 0 ? 'eager' : 'lazy'}
              decoding="async"
              {...(index === 0 ? ({ fetchpriority: 'high' } as const) : {})}
            />
          ))}
          <p className="sr-only" aria-live="polite">
            {slides[activeIndex]?.alt}
          </p>
        </div>
      ) : (
        <OptimizedBackgroundVideo
          videoPath={videoPath}
          ariaLabel={ariaLabel}
          priority
          pauseWhenOffscreen={false}
          maxWidth={1920}
          quality={48}
        />
      )}
      {children}
    </section>
  );
}