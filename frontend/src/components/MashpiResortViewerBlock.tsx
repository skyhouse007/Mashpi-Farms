import { useCallback, useEffect, useRef, useState } from 'react';
import type { MashpiViewerPhoto } from '../data/mashpiResortViewerPhotos';
import { mashpiThumbDimensions } from '../data/mashpiResortGallery';
import { ImageLightbox } from './ImageLightbox';
import { SiteImage } from './SiteMedia';

function CarouselChevron({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {direction === 'left' ? <path d="M14 6l-6 6 6 6" /> : <path d="M10 6l6 6-6 6" />}
    </svg>
  );
}

type Props = {
  photos: MashpiViewerPhoto[];
  variant?: 'page-hero' | 'embedded';
  viewerLabel?: string;
  controlsLabel?: string;
};

export function MashpiResortViewerBlock({
  photos,
  variant = 'embedded',
  viewerLabel = 'Resort photo viewer',
  controlsLabel = 'Resort photo gallery controls',
}: Props) {
  const count = photos.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const stripRef = useRef<HTMLUListElement>(null);

  const active = photos[activeIndex] ?? photos[0];

  const showPhoto = useCallback(
    (index: number) => {
      setActiveIndex((index + count) % count);
    },
    [count],
  );

  useEffect(() => {
    const item = stripRef.current?.children[activeIndex] as HTMLElement | undefined;
    item?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [activeIndex]);

  const lightboxOpen = lightboxIndex != null;
  const lightboxPhoto = lightboxOpen ? photos[lightboxIndex] : null;

  const stepLightbox = useCallback(
    (delta: number) => {
      setLightboxIndex((i) => {
        if (i == null) return i;
        const next = (i + delta + count) % count;
        setActiveIndex(next);
        return next;
      });
    },
    [count],
  );

  if (count === 0) return null;

  const heroClassName =
    variant === 'page-hero'
      ? 'relative -mt-[var(--site-header-stack-h,5rem)] h-[100dvh] min-h-[100svh] w-full overflow-hidden bg-forest-950'
      : 'relative h-[min(88vh,42rem)] w-full overflow-hidden bg-forest-950 sm:h-[min(88vh,48rem)]';

  return (
    <>
      <section className={heroClassName} aria-label={viewerLabel}>
        {photos.map((photo, index) => (
          <SiteImage
            key={photo.src}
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

        <button
          type="button"
          className="absolute inset-0 z-[1] cursor-zoom-in border-0 bg-transparent p-0"
          onClick={() => setLightboxIndex(activeIndex)}
          aria-label={`View full size: ${active?.alt ?? 'Resort photo'}`}
        />
      </section>

      <section
        className="border-t border-forest-800 bg-forest-950 section-pad !py-4 sm:!py-5"
        aria-label={controlsLabel}
      >
        <div
          className="mx-auto flex max-w-7xl items-center gap-2 sm:gap-3"
          role="group"
          aria-label="Resort photo thumbnails"
        >
          <button
            type="button"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold-400/70 bg-forest-900 text-sand-50 transition hover:bg-forest-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-950"
            onClick={() => showPhoto(activeIndex - 1)}
            aria-label="Previous photo"
          >
            <CarouselChevron direction="left" />
          </button>

          <ul
            ref={stripRef}
            className="flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1 snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="list"
          >
            {photos.map((photo, index) => {
              const selected = index === activeIndex;
              const stripSrc = photo.thumbSrc ?? photo.src;
              const thumbSize =
                photo.width && photo.height
                  ? mashpiThumbDimensions({
                      src: photo.src,
                      thumbSrc: stripSrc,
                      alt: photo.alt,
                      category: 'gallery',
                      width: photo.width,
                      height: photo.height,
                      aspectRatio: photo.width / photo.height,
                    })
                  : { width: 112, height: 80 };
              return (
                <li key={`${photo.src}-${index}`} className="shrink-0 snap-start">
                  <button
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    className={`block overflow-hidden border-2 transition ${
                      selected
                        ? 'border-gold-400 ring-2 ring-gold-400/40'
                        : 'border-sand-200/30 hover:border-sand-200/60'
                    }`}
                    aria-label={photo.alt}
                    aria-current={selected ? 'true' : undefined}
                  >
                    <SiteImage
                      src={stripSrc}
                      alt=""
                      width={thumbSize.width}
                      height={thumbSize.height}
                      className="h-20 w-28 object-cover sm:h-24 sm:w-36"
                      loading={index < 5 ? 'eager' : 'lazy'}
                      decoding="async"
                    />
                  </button>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold-400/70 bg-forest-900 text-sand-50 transition hover:bg-forest-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-950"
            onClick={() => showPhoto(activeIndex + 1)}
            aria-label="Next photo"
          >
            <CarouselChevron direction="right" />
          </button>
        </div>
      </section>

      {lightboxPhoto ? (
        <ImageLightbox
          open={lightboxOpen}
          src={lightboxPhoto.src}
          alt={lightboxPhoto.alt}
          onClose={() => setLightboxIndex(null)}
          onPrev={() => stepLightbox(-1)}
          onNext={() => stepLightbox(1)}
        />
      ) : null}
    </>
  );
}