import { useEffect, useMemo, useState } from 'react';
import type { Cottage } from '../types';
import { cottageHeroMosaicTiles } from '../data/cottagePhotoTour';
import { cottageDisplayName, cottageGalleryPaths, resolveCottageHeroVideo } from '../data/cottagesFallback';
import { CottageDetailMeta } from './CottageDetailMeta';
import { CottageDetailHeroMobileCarousel } from './CottageDetailHeroMobileCarousel';
import { CottagePhotoTour } from './CottagePhotoTour';
import { OptimizedBackgroundVideo } from './OptimizedBackgroundVideo';
import { SiteImage } from './SiteMedia';

type Props = {
  cottage: Pick<
    Cottage,
    'slug' | 'name' | 'nameKannada' | 'heroImage' | 'heroVideo' | 'gallery' | 'maxGuests' | 'bedrooms' | 'photoTourCategories'
  >;
};

function ShareIcon() {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden className="h-4 w-4">
      <path d="M6 20v4a2 2 0 002 2h16a2 2 0 002-2v-4M16 4v16M10 10l6-6 6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function GridPhotosIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden className="h-4 w-4">
      <path d="M1 3a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H3a2 2 0 01-2-2V3zm8 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V3zM3 9a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H3zm8 0a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2h-2z" />
    </svg>
  );
}

function ShowAllPhotosBadge({ photoCount }: { photoCount: number }) {
  return (
    <span className="cottage-detail-hero-grid__show-all">
      <GridPhotosIcon />
      Show all photos
      <span className="sr-only">{` (${photoCount} total)`}</span>
    </span>
  );
}

export function CottageDetailHeroGrid({ cottage }: Props) {
  const photos = cottageGalleryPaths(cottage);
  const thumbs = useMemo(
    () => cottageHeroMosaicTiles(cottage.slug, photos, cottage.photoTourCategories),
    [cottage.slug, photos, cottage.photoTourCategories],
  );
  const hasMosaic = thumbs.length > 0;
  const displayName = cottageDisplayName(cottage);
  const videoPath = resolveCottageHeroVideo(cottage);

  const [photoTourOpen, setPhotoTourOpen] = useState(false);
  const [photoTourStartIndex, setPhotoTourStartIndex] = useState(0);
  const [photoTourStartSectionId, setPhotoTourStartSectionId] = useState<string | undefined>();
  const [photoTourOverview, setPhotoTourOverview] = useState(false);
  useEffect(() => {
    setPhotoTourOpen(false);
    setPhotoTourStartIndex(0);
    setPhotoTourStartSectionId(undefined);
    setPhotoTourOverview(false);
  }, [cottage.slug]);

  const openPhotoTourOverview = () => {
    setPhotoTourStartIndex(0);
    setPhotoTourStartSectionId(undefined);
    setPhotoTourOverview(true);
    setPhotoTourOpen(true);
  };

  const openPhotoTourFromMosaic = (tileIndex: number) => {
    const tile = thumbs[tileIndex];
    if (!tile) return;
    const isLast = tileIndex === thumbs.length - 1;
    if (isLast) {
      openPhotoTourOverview();
      return;
    }
    setPhotoTourStartIndex(tile.photoIndex);
    setPhotoTourStartSectionId(tile.sectionId);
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
    <section className="cottage-detail-hero-grid section-pad max-w-7xl mx-auto" aria-labelledby="cottage-detail-hero-title">
      <div className="cottage-detail-hero-grid__mobile-stack lg:contents">
        <CottageDetailHeroMobileCarousel
          cottageName={cottage.name}
          cottageSlug={cottage.slug}
          videoPath={videoPath}
          photos={photos}
          onShare={() => void onShare()}
          onOpenGallery={() => openPhotoTourOverview()}
        />

        <div className="cottage-detail-hero-grid__toolbar cottage-detail-hero-grid__toolbar--mobile-sheet">
          <div className="cottage-detail-hero-grid__intro">
            <h1 id="cottage-detail-hero-title" className="cottage-detail-hero-grid__title">
              {displayName}
            </h1>
            <CottageDetailMeta cottage={cottage} className="cottage-detail-meta--hero-sheet" />
          </div>
          <div className="cottage-detail-hero-grid__actions cottage-detail-hero-grid__actions--desktop">
            <button type="button" className="cottage-detail-hero-grid__action" onClick={() => void onShare()}>
              <ShareIcon />
              Share
            </button>
          </div>
        </div>
      </div>

      <div
        id="photos"
        className={`cottage-detail-hero-grid__mosaic cottage-detail-hero-grid__mosaic--desktop scroll-mt-28${hasMosaic ? '' : ' cottage-detail-hero-grid__mosaic--video-only'}`}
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
        </div>

        {hasMosaic ? (
          <div className="cottage-detail-hero-grid__thumbs" aria-label={`${cottage.name} photos`}>
            {thumbs.map((tile, i) => {
              const isLast = i === thumbs.length - 1;
              const label = tile.sectionTitle
                ? isLast
                  ? `Show all ${photos.length} photos — photo tour overview`
                  : `Open ${tile.sectionTitle} in photo tour`
                : isLast
                  ? `Show all ${photos.length} photos`
                  : `Open photo ${tile.photoIndex + 1} in gallery`;
              return (
                <button
                  key={`${tile.src}-${i}`}
                  type="button"
                  className="cottage-detail-hero-grid__thumb cottage-detail-hero-grid__media-tile"
                  onClick={() => openPhotoTourFromMosaic(i)}
                  aria-label={label}
                >
                  <SiteImage
                    src={tile.src}
                    alt=""
                    className="cottage-detail-hero-grid__thumb-image"
                    loading={i < 2 ? 'eager' : 'lazy'}
                    decoding="async"
                  />
                  {isLast ? <ShowAllPhotosBadge photoCount={photos.length} /> : null}
                </button>
              );
            })}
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