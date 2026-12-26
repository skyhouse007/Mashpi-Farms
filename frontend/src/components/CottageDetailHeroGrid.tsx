import { useEffect, useMemo, useState } from 'react';
import type { Cottage } from '../types';
import { cottagePhotoTourSections, photoTourSectionForPhotoIndex } from '../data/cottagePhotoTour';
import { cottageDisplayName, cottageGalleryPaths, resolveCottageHeroVideo } from '../data/cottagesFallback';
import { CottageDetailHeroVideoOverlay } from './CottageDetailHeroVideoOverlay';
import { CottagePhotoTour } from './CottagePhotoTour';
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
  const photos = cottageGalleryPaths(cottage);
  const hasMosaic = photos.length > 0;
  const displayName = cottageDisplayName(cottage);
  const videoPath = resolveCottageHeroVideo(cottage);

  const [photoTourOpen, setPhotoTourOpen] = useState(false);
  const [photoTourStartIndex, setPhotoTourStartIndex] = useState(0);
  const [photoTourStartSectionId, setPhotoTourStartSectionId] = useState<string | undefined>();
  const [photoTourOverview, setPhotoTourOverview] = useState(false);
  const [thumbStart, setThumbStart] = useState(0);
  const thumbVisibleCount = useThumbVisibleCount();
  const tourSections = useMemo(
    () => cottagePhotoTourSections(cottage.slug, photos, cottage.photoTourCategories),
    [cottage.slug, photos, cottage.photoTourCategories],
  );
  const visibleThumbs = useMemo(
    () => photos.slice(thumbStart, thumbStart + thumbVisibleCount),
    [photos, thumbStart, thumbVisibleCount],
  );
  const showThumbNav = photos.length > thumbVisibleCount;
  const canThumbPrev = thumbStart > 0;
  const canThumbNext = thumbStart + thumbVisibleCount < photos.length;

  useEffect(() => {
    setPhotoTourOpen(false);
    setPhotoTourStartIndex(0);
    setPhotoTourStartSectionId(undefined);
    setPhotoTourOverview(false);
    setThumbStart(0);
  }, [cottage.slug]);

  useEffect(() => {
    setThumbStart((start) =>
      Math.min(start, Math.max(0, photos.length - thumbVisibleCount)),
    );
  }, [photos.length, thumbVisibleCount]);

  const openPhotoTourAt = (photoIndex: number) => {
    const section = photoTourSectionForPhotoIndex(tourSections, photos, photoIndex);
    setPhotoTourStartIndex(photoIndex);
    setPhotoTourStartSectionId(section?.id);
    setPhotoTourOverview(false);
    setPhotoTourOpen(true);
  };

  const onShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: displayName, url });
        return;
      }
    } catch {
      /* user cancelled */
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      /* ignore */
    }
  };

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
                  const section = photoTourSectionForPhotoIndex(tourSections, photos, photoIndex);
                  const label = section?.title
                    ? `Open ${section.title} in photo tour`
                    : `Open photo ${photoIndex + 1} of ${photos.length}`;
                  return (
                    <button
                      key={`${src}-${photoIndex}`}
                      type="button"
                      className="cottage-detail-hero-grid__thumb cottage-detail-hero-grid__media-tile"
                      onClick={() => openPhotoTourAt(photoIndex)}
                      aria-label={label}
                    >
                      <SiteImage
                        src={src}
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

      {photos.length > 0 ? (
        <CottagePhotoTour
          open={photoTourOpen}
          onClose={() => setPhotoTourOpen(false)}
          cottage={cottage}
          startPhotoIndex={photoTourStartIndex}
          startSectionId={photoTourStartSectionId}
          startInOverview={photoTourOverview}
          onShare={() => void onShare()}
        />
      ) : null}
    </section>
  );
}