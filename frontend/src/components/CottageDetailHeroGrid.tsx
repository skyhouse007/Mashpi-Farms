import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Cottage } from '../types';
import { cottageDisplayName, cottageGalleryPaths, resolveCottageHeroVideo } from '../data/cottagesFallback';
import { CottageDetailHeroVideoOverlay } from './CottageDetailHeroVideoOverlay';
import { ImageLightbox } from './ImageLightbox';
import { OptimizedBackgroundVideo } from './OptimizedBackgroundVideo';
import { SiteImage } from './SiteMedia';

type Props = {
  cottage: Pick<
    Cottage,
    | 'slug'
    | 'name'
    | 'nameKannada'
    | 'heroImage'
    | 'heroVideo'
    | 'gallery'
    | 'maxGuests'
    | 'bedrooms'
    | 'areaSqFt'
    | 'photoTourCategories'
  >;
};

function useThumbVisibleCount() {
  const [visible, setVisible] = useState(4);

  useEffect(() => {
    const narrow = window.matchMedia('(max-width: 639px)');
    const update = () => setVisible(narrow.matches ? 2 : 4);
    update();
    narrow.addEventListener('change', update);
    return () => narrow.removeEventListener('change', update);
  }, []);

  return visible;
}

/** Smaller WebP for Mashpi drone strip thumbs (full res still used in photo tour). */
function cottageStripThumbSrc(src: string) {
  if (src.includes('/images/mashpi/graded/gallery/Photo_')) {
    return src.replace('/graded/gallery/', '/graded/gallery/_thumbs/');
  }
  return src;
}

function ThumbCarouselChevron({ direction }: { direction: 'left' | 'right' }) {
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
      {direction === 'left' ? (
        <path d="M14 6l-6 6 6 6" />
      ) : (
        <path d="M10 6l6 6-6 6" />
      )}
    </svg>
  );
}

export function CottageDetailHeroGrid({ cottage }: Props) {
  const photos = useMemo(() => cottageGalleryPaths(cottage), [cottage.heroImage, cottage.gallery]);
  const hasMosaic = photos.length > 0;
  const displayName = cottageDisplayName(cottage);
  const videoPath = resolveCottageHeroVideo(cottage);

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [thumbStart, setThumbStart] = useState(0);
  const thumbVisibleCount = useThumbVisibleCount();
  const visibleThumbs = useMemo(
    () => photos.slice(thumbStart, thumbStart + thumbVisibleCount),
    [photos, thumbStart, thumbVisibleCount],
  );
  const showThumbNav = photos.length > thumbVisibleCount;
  const canThumbPrev = thumbStart > 0;
  const canThumbNext = thumbStart + thumbVisibleCount < photos.length;

  useEffect(() => {
    setLightboxIndex(null);
    setThumbStart(0);
  }, [cottage.slug]);

  useEffect(() => {
    setThumbStart((start) =>
      Math.min(start, Math.max(0, photos.length - thumbVisibleCount)),
    );
  }, [photos.length, thumbVisibleCount]);

  const stepLightbox = useCallback(
    (delta: number) => {
      setLightboxIndex((i) => {
        if (i == null) return i;
        return (i + delta + photos.length) % photos.length;
      });
    },
    [photos.length],
  );

  return (
    <section
      className="cottage-detail-hero-grid section-pad"
      aria-label={`Photos and video of ${displayName}`}
    >
      <div
        id="photos"
        className={`cottage-detail-hero-grid__mosaic scroll-mt-28${hasMosaic ? '' : ' cottage-detail-hero-grid__mosaic--video-only'}`}
      >
        <div className="cottage-detail-hero-grid__main cottage-detail-hero-grid__media-tile">
          <OptimizedBackgroundVideo
            videoPath={videoPath}
            videoClassName="cottage-detail-hero-grid__video"
            ariaLabel={`${cottage.name} at Mashpi Farms`}
            priority
            pauseWhenOffscreen={false}
            maxWidth={1920}
            quality={48}
          />
          <CottageDetailHeroVideoOverlay title={displayName} headingId="cottage-detail-hero-title" />
        </div>

        {hasMosaic ? (
          <div className="cottage-detail-hero-grid__thumbs-block">
            <div className="cottage-detail-hero-grid__thumbs-strip">
              <div className="cottage-detail-hero-grid__thumbs" aria-label={`${cottage.name} photos`}>
                {visibleThumbs.map((src, i) => {
                  const photoIndex = thumbStart + i;
                  const label = `View full size photo ${photoIndex + 1} of ${photos.length}`;
                  return (
                    <button
                      key={src}
                      type="button"
                      className="cottage-detail-hero-grid__thumb cottage-detail-hero-grid__media-tile"
                      onClick={() => setLightboxIndex(photoIndex)}
                      aria-label={label}
                    >
                      <SiteImage
                        src={cottageStripThumbSrc(src)}
                        alt=""
                        className="cottage-detail-hero-grid__thumb-image"
                        loading={photoIndex < 2 ? 'eager' : 'lazy'}
                        decoding="async"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
            {showThumbNav ? (
              <div className="cottage-detail-hero-grid__thumbs-nav-wrap">
                <div
                  className="experiences-slider__nav experiences-slider__nav--copy"
                  role="group"
                  aria-label="Hero photos navigation"
                >
                  <button
                    type="button"
                    className="experiences-slider__nav-btn"
                    onClick={() => setThumbStart((start) => Math.max(0, start - 1))}
                    disabled={!canThumbPrev}
                    aria-label="Previous photos"
                  >
                    <ThumbCarouselChevron direction="left" />
                  </button>
                  <button
                    type="button"
                    className="experiences-slider__nav-btn"
                    onClick={() =>
                      setThumbStart((start) =>
                        Math.min(Math.max(0, photos.length - thumbVisibleCount), start + 1),
                      )
                    }
                    disabled={!canThumbNext}
                    aria-label="Next photos"
                  >
                    <ThumbCarouselChevron direction="right" />
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {lightboxIndex != null && photos[lightboxIndex] ? (
        <ImageLightbox
          open
          src={photos[lightboxIndex]}
          alt={`${displayName} photo ${lightboxIndex + 1} of ${photos.length}`}
          onClose={() => setLightboxIndex(null)}
          onPrev={photos.length > 1 ? () => stepLightbox(-1) : undefined}
          onNext={photos.length > 1 ? () => stepLightbox(1) : undefined}
        />
      ) : null}
    </section>
  );
}