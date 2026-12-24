import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  titleId: string;
  children: ReactNode;
  ariaLabel?: string;
};

function CloseIcon() {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden className="h-4 w-4">
      <path d="M8 8l16 16M24 8L8 24" strokeLinecap="round" />
    </svg>
  );
}

export function CottageDetailModal({ open, onClose, title, titleId, children, ariaLabel }: Props) {
  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="cottage-amenities-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-label={ariaLabel}
    >
      <button type="button" className="cottage-amenities-modal__backdrop" onClick={onClose} aria-label="Close dialog" />
      <div className="cottage-amenities-modal__panel">
        <div className="cottage-amenities-modal__header">
          <button type="button" className="cottage-amenities-modal__close" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
          <h2 id={titleId} className="cottage-amenities-modal__title">
            {title}
          </h2>
        </div>
        <div className="cottage-amenities-modal__body">{children}</div>
      </div>
    </div>,
    document.body,
  );
}