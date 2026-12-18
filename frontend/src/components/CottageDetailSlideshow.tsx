import { useEffect, useState } from 'react';
import { ImageLightbox, SlideshowFullscreenIcon } from './ImageLightbox';
import { OptimizedBackgroundVideo } from './OptimizedBackgroundVideo';
import { SiteImage } from './SiteMedia';

export type CottageDetailSlide = {
  src: string;
  label?: string;
  alt?: string;
  videoPath?: string;
};

type Props = {
  slides: CottageDetailSlide[];
  ariaLabel: string;
  className?: string;
  counterClassName?: string;
  /** Amenities: label centered on the image. Gallery: omit (counter only). */
  captionPlacement?: 'below' | 'overlay';
};

export function CottageDetailSlideshow({
  slides,
  ariaLabel,
  className = '',
  counterClassName = '',
  captionPlacement = 'below',
}: Props) {
  const [index, setIndex] = useState(0);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);

  useEffect(() => {
    setIndex(0);
    setFullscreenOpen(false);
  }, [slides]);

  if (!slides.length) return null;

  const last = slides.length - 1;
  const slide = slides[index]!;
  const slideAlt = slide.alt ?? slide.label ?? '';

  const goPrev = () => setIndex((i) => (i <= 0 ? last : i - 1));
  const goNext = () => setIndex((i) => (i >= last ? 0 : i + 1));

  const overlayCaption = captionPlacement === 'overlay' && slide.label;
  const caption = slide.label ? (
    <p
      className={
        overlayCaption
          ? 'cottage-detail-slideshow__caption cottage-detail-slideshow__caption--overlay'
          : 'cottage-detail-slideshow__caption'
      }
    >
      {slide.label}
    </p>
  ) : null;

  const counterText = slides.length > 1 ? `${index + 1} / ${slides.length}` : undefined;
  const isVideoSlide = Boolean(slide.videoPath);

  return (
    <>
      <div
        className={`cottage-detail-slideshow${overlayCaption ? ' cottage-detail-slideshow--caption-overlay' : ''} ${className}`.trim()}
        aria-roledescription="carousel"
        aria-label={ariaLabel}
      >
        <div className="cottage-detail-slideshow__frame">
          {slide.videoPath ? (
            <OptimizedBackgroundVideo
              key={`${slide.videoPath}-${index}`}
              videoPath={slide.videoPath}
              videoClassName="cottage-detail-slideshow__video"
              ariaLabel={slideAlt}
              layout="fill"
              pauseWhenOffscreen={false}
              playWhen
              maxWidth={960}
              quality={42}
            />
          ) : (
            <SiteImage
              src={slide.src}
              alt={slideAlt}
              className="cottage-detail-slideshow__image"
              loading={index === 0 ? 'eager' : 'lazy'}
              decoding="async"
            />
          )}
          {overlayCaption ? caption : null}
          {!isVideoSlide && (
            <button
              type="button"
              className="cottage-detail-slideshow__fullscreen"
              onClick={() => setFullscreenOpen(true)}
              aria-label="Open full screen image"
            >
              <SlideshowFullscreenIcon />
            </button>
          )}
          {slides.length > 1 && (
            <>
              <button
                type="button"
                className="cottage-detail-slideshow__nav cottage-detail-slideshow__nav--prev"
                onClick={goPrev}
                aria-label="Previous slide"
              >
                ‹
              </button>
              <button
                type="button"
                className="cottage-detail-slideshow__nav cottage-detail-slideshow__nav--next"
                onClick={goNext}
                aria-label="Next slide"
              >
                ›
              </button>
            </>
          )}
        </div>

        {!overlayCaption ? caption : null}

        {counterText && (
          <p className={`cottage-detail-slideshow__counter ${counterClassName}`.trim()} aria-live="polite">
            {counterText}
          </p>
        )}
      </div>

      {!isVideoSlide && (
        <ImageLightbox
          open={fullscreenOpen}
          src={slide.src}
          alt={slideAlt}
          onClose={() => setFullscreenOpen(false)}
          onPrev={slides.length > 1 ? goPrev : undefined}
          onNext={slides.length > 1 ? goNext : undefined}
        />
      )}
    </>
  );
}