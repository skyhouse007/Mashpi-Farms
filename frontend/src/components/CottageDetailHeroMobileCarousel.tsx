import { useCallback, useEffect, useRef, useState } from 'react';
import { CottageDetailHeroVideoOverlay } from './CottageDetailHeroVideoOverlay';
import { OptimizedBackgroundVideo } from './OptimizedBackgroundVideo';
import { SiteImage } from './SiteMedia';

type Props = {
  cottageName: string;
  cottageSlug: string;
  videoPath: string;
  videoTitle: string;
  photos: string[];
  onShare: () => void;
  onOpenGallery: (photoIndex: number) => void;
};

function GridPhotosIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden className="h-4 w-4">
      <path d="M1 3a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H3a2 2 0 01-2-2V3zm8 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V3zM3 9a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H3zm8 0a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2h-2z" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden className="h-4 w-4">
      <path d="M6 20v4a2 2 0 002 2h16a2 2 0 002-2v-4M16 4v16M10 10l6-6 6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CottageDetailHeroMobileCarousel({
  cottageName,
  cottageSlug,
  videoPath,
  videoTitle,
  photos,
  onShare,
  onOpenGallery,
}: Props) {
  const slideCount = 1 + photos.length;
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setIndex(0);
  }, [cottageSlug, photos.length, videoPath]);

  const goPrev = useCallback(() => {
    setIndex((i) => (i <= 0 ? slideCount - 1 : i - 1));
  }, [slideCount]);

  const goNext = useCallback(() => {
    setIndex((i) => (i >= slideCount - 1 ? 0 : i + 1));
  }, [slideCount]);

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartX.current;
    const end = e.changedTouches[0]?.clientX;
    touchStartX.current = null;
    if (start == null || end == null) return;
    const dx = end - start;
    if (Math.abs(dx) < 40) return;
    if (dx > 0) goPrev();
    else goNext();
  };

  const galleryIndex = index === 0 ? 0 : index - 1;
  const showNav = slideCount > 1;

  return (
    <div
      className="cottage-detail-hero-grid__mobile-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label={`${cottageName} photos and video`}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="cottage-detail-hero-grid__mobile-carousel-stage">
        <button type="button" className="cottage-detail-hero-grid__mobile-share" onClick={onShare} aria-label="Share">
          <ShareIcon />
        </button>
        <ul
          className="cottage-detail-hero-grid__mobile-track flex motion-reduce:transition-none"
          style={{ transform: `translateX(-${index * 100}%)` }}
          aria-live="polite"
        >
          <li className="cottage-detail-hero-grid__mobile-slide" aria-hidden={index !== 0}>
            <div className="cottage-detail-hero-grid__mobile-frame">
              <OptimizedBackgroundVideo
                videoPath={videoPath}
                videoClassName="cottage-detail-hero-grid__video"
                ariaLabel={`${cottageName} at Mashpi Farms`}
                priority
                pauseWhenOffscreen={false}
                playWhen={index === 0}
                maxWidth={1920}
                quality={48}
              />
              <CottageDetailHeroVideoOverlay title={videoTitle} />
            </div>
          </li>
          {photos.map((src, photoIndex) => {
            const slideIndex = photoIndex + 1;
            return (
              <li
                key={`${src}-${photoIndex}`}
                className="cottage-detail-hero-grid__mobile-slide"
                aria-hidden={index !== slideIndex}
              >
                <div className="cottage-detail-hero-grid__mobile-frame">
                  <SiteImage
                    src={src}
                    alt={`${cottageName} photo ${photoIndex + 1}`}
                    className="cottage-detail-hero-grid__mobile-image"
                    loading={photoIndex === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                  />
                </div>
              </li>
            );
          })}
        </ul>

        <div className="cottage-detail-hero-grid__mobile-chrome">
          {showNav ? (
            <p className="cottage-detail-hero-grid__mobile-counter" aria-live="polite">
              {index + 1} / {slideCount}
            </p>
          ) : null}
          {photos.length > 0 ? (
            <button
              type="button"
              className="cottage-detail-hero-grid__show-all cottage-detail-hero-grid__show-all--btn"
              onClick={() => onOpenGallery(galleryIndex)}
              aria-label={`Show all ${photos.length} photos`}
            >
              <GridPhotosIcon />
              Show all photos
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}