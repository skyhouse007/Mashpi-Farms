import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  cottagePhotoTourSections,
  photoTourSectionForPhotoIndex,
  type CottagePhotoTourSection,
} from '../data/cottagePhotoTour';
import { cottageDisplayName, cottageGalleryPaths } from '../data/cottagesFallback';
import { ImageLightbox } from './ImageLightbox';
import { SiteImage } from './SiteMedia';

type Props = {
  open: boolean;
  onClose: () => void;
  cottage: {
    slug: string;
    name: string;
    nameKannada?: string;
    heroImage?: string;
    gallery?: string[];
    photoTourCategories?: import('../types').CottagePhotoTourCategory[];
  };
  startPhotoIndex?: number;
  /** Open directly to this photo-tour category (living room, bedroom, etc.). */
  startSectionId?: string;
  /** When true, always show the category overview (e.g. “Show all photos”). */
  startInOverview?: boolean;
  onShare: () => void;
};

function BackIcon() {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden className="h-4 w-4">
      <path d="M20 6L10 16l10 10" strokeLinecap="round" strokeLinejoin="round" />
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

function HeartIcon() {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden className="h-4 w-4">
      <path
        d="M16 26s-9-5.8-12-11.2C2.2 10.8 4.6 6 8.8 6c2.2 0 4.2 1.2 5.2 3.1C15 7.2 17 6 19.2 6 23.4 6 25.8 10.8 28 14.8 25 20.2 16 26 16 26z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TourHeader({
  onBack,
  title,
  titleId,
  onShare,
}: {
  onBack: () => void;
  title: string;
  titleId?: string;
  onShare: () => void;
}) {
  return (
    <header className="cottage-photo-tour__header">
      <button type="button" className="cottage-photo-tour__back" onClick={onBack} aria-label="Back">
        <BackIcon />
      </button>
      {titleId ? (
        <h1 id={titleId} className="cottage-photo-tour__heading">
          {title}
        </h1>
      ) : (
        <span className="cottage-photo-tour__heading-spacer" aria-hidden />
      )}
      <div className="cottage-photo-tour__header-actions">
        <button type="button" className="cottage-photo-tour__header-action" onClick={onShare}>
          <ShareIcon />
          Share
        </button>
        <button type="button" className="cottage-photo-tour__header-action" aria-label="Save to wishlist">
          <HeartIcon />
          Save
        </button>
      </div>
    </header>
  );
}

function masonryTileClass(index: number, total: number): string {
  if (index === 0) return ' cottage-photo-tour__masonry-item--hero';
  const tail = total - 1;
  if (tail % 2 === 1 && index === total - 1) return ' cottage-photo-tour__masonry-item--hero';
  return (index - 1) % 2 === 0
    ? ' cottage-photo-tour__masonry-item--tall'
    : ' cottage-photo-tour__masonry-item--wide';
}

function MasonryPhotos({
  photos,
  cottageName,
  sectionTitle,
  onPhotoClick,
}: {
  photos: string[];
  cottageName: string;
  sectionTitle: string;
  onPhotoClick: (localIndex: number) => void;
}) {
  return (
    <div className="cottage-photo-tour__masonry">
      {photos.map((src, i) => (
        <button
          key={`${src}-${i}`}
          type="button"
          className={`cottage-photo-tour__masonry-item${masonryTileClass(i, photos.length)}`}
          onClick={() => onPhotoClick(i)}
        >
          <SiteImage
            src={src}
            alt={`${sectionTitle} — ${cottageName} photo ${i + 1}`}
            className="cottage-photo-tour__masonry-image"
            loading={i < 2 ? 'eager' : 'lazy'}
            decoding="async"
          />
        </button>
      ))}
    </div>
  );
}

export function CottagePhotoTour({
  open,
  onClose,
  cottage,
  startPhotoIndex = 0,
  startSectionId,
  startInOverview = false,
  onShare,
}: Props) {
  const titleId = useId();
  const photos = cottageGalleryPaths(cottage);
  const sections = useMemo(
    () => cottagePhotoTourSections(cottage.slug, photos, cottage.photoTourCategories),
    [cottage.slug, photos, cottage.photoTourCategories],
  );
  const displayName = cottageDisplayName(cottage);

  const [activeSection, setActiveSection] = useState<CottagePhotoTourSection | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const scrollRootRef = useRef<HTMLDivElement>(null);

  const openOverview = useCallback(() => setActiveSection(null), []);

  useEffect(() => {
    if (!open) {
      setActiveSection(null);
      setLightboxIndex(null);
      return;
    }

    if (startInOverview || !sections.length) {
      setActiveSection(null);
      return;
    }

    if (startSectionId) {
      const byId = sections.find((s) => s.id === startSectionId);
      if (byId) {
        setActiveSection(byId);
        return;
      }
    }

    const section = photoTourSectionForPhotoIndex(sections, photos, startPhotoIndex);
    setActiveSection(section ?? null);
  }, [open, cottage.slug, startInOverview, startSectionId, startPhotoIndex, sections, photos]);

  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && lightboxIndex == null) {
        if (activeSection) openOverview();
        else onClose();
      }
    };

    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose, activeSection, lightboxIndex, openOverview]);

  const globalIndexForSectionPhoto = useCallback(
    (section: CottagePhotoTourSection, localIndex: number) => {
      const src = section.photoPaths[localIndex];
      const global = photos.indexOf(src);
      return global >= 0 ? global : 0;
    },
    [photos],
  );

  const openCategory = (section: CottagePhotoTourSection) => {
    setActiveSection(section);
    scrollRootRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (!open || !photos.length) return null;

  const lightboxSrc = lightboxIndex != null ? photos[lightboxIndex] : undefined;

  return createPortal(
    <div
      className={`cottage-photo-tour${activeSection ? '' : ' cottage-photo-tour--overview'}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div ref={scrollRootRef} className="cottage-photo-tour__scroll">
        {activeSection ? (
          <>
            <TourHeader
              titleId={titleId}
              title={activeSection.title}
              onBack={openOverview}
              onShare={onShare}
            />
            <div className="cottage-photo-tour__section-layout cottage-photo-tour__room">
              <h2 className="cottage-photo-tour__section-heading">{activeSection.title}</h2>
              <MasonryPhotos
                photos={activeSection.photoPaths}
                cottageName={cottage.name}
                sectionTitle={activeSection.title}
                onPhotoClick={(localIndex) =>
                  setLightboxIndex(globalIndexForSectionPhoto(activeSection, localIndex))
                }
              />
            </div>
          </>
        ) : (
          <>
            <TourHeader title="Photo tour" onBack={onClose} onShare={onShare} />
            <div className="cottage-photo-tour__overview">
              <h1 id={titleId} className="cottage-photo-tour__overview-title">
                Photo tour
              </h1>
              <nav className="cottage-photo-tour__categories" aria-label="Photo categories">
                {sections.map((section) => {
                  const cover = section.coverImage ?? section.photoPaths[0];
                  if (!cover) return null;
                  return (
                    <button
                      key={section.id}
                      type="button"
                      className="cottage-photo-tour__category"
                      onClick={() => openCategory(section)}
                    >
                      <span className="cottage-photo-tour__category-image-wrap">
                        <SiteImage
                          src={cover}
                          alt=""
                          className="cottage-photo-tour__category-image"
                          loading="lazy"
                          decoding="async"
                        />
                      </span>
                      <span className="cottage-photo-tour__category-label">{section.title}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="cottage-photo-tour__feed">
                {sections.map((section) => (
                  <section
                    key={section.id}
                    id={`cottage-photo-tour-section-${section.id}`}
                    className="cottage-photo-tour__section-layout cottage-photo-tour__feed-section"
                    aria-labelledby={`cottage-photo-tour-feed-${section.id}`}
                  >
                    <h2 id={`cottage-photo-tour-feed-${section.id}`} className="cottage-photo-tour__section-heading">
                      {section.title}
                    </h2>
                    <MasonryPhotos
                      photos={section.photoPaths}
                      cottageName={cottage.name}
                      sectionTitle={section.title}
                      onPhotoClick={(localIndex) =>
                        setLightboxIndex(globalIndexForSectionPhoto(section, localIndex))
                      }
                    />
                  </section>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {lightboxSrc ? (
        <ImageLightbox
          open={lightboxIndex != null}
          src={lightboxSrc}
          alt={`${displayName} photo ${(lightboxIndex ?? 0) + 1}`}
          onClose={() => setLightboxIndex(null)}
          onPrev={
            photos.length > 1
              ? () => setLightboxIndex((i) => (i == null || i <= 0 ? photos.length - 1 : i - 1))
              : undefined
          }
          onNext={
            photos.length > 1
              ? () => setLightboxIndex((i) => (i == null || i >= photos.length - 1 ? 0 : i + 1))
              : undefined
          }
        />
      ) : null}
    </div>,
    document.body,
  );
}