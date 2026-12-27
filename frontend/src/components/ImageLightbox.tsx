import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { SiteImage } from './SiteMedia';

type Props = {
  open: boolean;
  src: string;
  alt?: string;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
};

function LightboxExpandIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden>
      <path d="M8 3H5a2 2 0 00-2 2v3M16 3h3a2 2 0 012 2v3M8 21H5a2 2 0 01-2-2v-3M16 21h3a2 2 0 002-2v-3" />
    </svg>
  );
}

export function SlideshowFullscreenIcon() {
  return <LightboxExpandIcon />;
}

function LightboxChevron({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg
      className="h-5 w-5"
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

export function ImageLightbox({ open, src, alt, onClose, onPrev, onNext }: Props) {
  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && onPrev) onPrev();
      if (e.key === 'ArrowRight' && onNext) onNext();
    };

    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose, onPrev, onNext]);

  if (!open) return null;

  return createPortal(
    <div className="image-lightbox" role="dialog" aria-modal="true" aria-label={alt || 'Full size image'}>
      <button type="button" className="image-lightbox__backdrop" onClick={onClose} aria-label="Close full screen view" />
      <button type="button" className="image-lightbox__dismiss" onClick={onClose} aria-label="Close">
        ×
      </button>
      {onPrev ? (
        <button
          type="button"
          className="image-lightbox__nav image-lightbox__nav--prev"
          onClick={(e) => {
            e.stopPropagation();
            onPrev();
          }}
          aria-label="Previous image"
        >
          <LightboxChevron direction="left" />
        </button>
      ) : null}
      {onNext ? (
        <button
          type="button"
          className="image-lightbox__nav image-lightbox__nav--next"
          onClick={(e) => {
            e.stopPropagation();
            onNext();
          }}
          aria-label="Next image"
        >
          <LightboxChevron direction="right" />
        </button>
      ) : null}
      <div className="image-lightbox__content">
        <SiteImage src={src} alt={alt ?? ''} className="image-lightbox__image" />
      </div>
    </div>,
    document.body,
  );
}