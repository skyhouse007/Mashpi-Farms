import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { SITE_HEADER_NAV } from '../data/siteHeaderNav';
import { SiteHeaderNavLink } from './SiteHeaderNav';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function SiteHeaderMobileMenuButton({ open, onOpenChange }: Props) {
  return (
    <button
      type="button"
      className="site-header-mobile-menu__toggle"
      aria-label={open ? 'Close menu' : 'Open menu'}
      aria-expanded={open}
      aria-controls="site-header-mobile-menu"
      onClick={() => onOpenChange(!open)}
    >
      <span className="site-header-mobile-menu__bar" aria-hidden />
      <span className="site-header-mobile-menu__bar" aria-hidden />
      <span className="site-header-mobile-menu__bar" aria-hidden />
    </button>
  );
}

export function SiteHeaderMobileMenuPanel({ open, onOpenChange }: Props) {
  const location = useLocation();

  useEffect(() => {
    onOpenChange(false);
  }, [location.pathname, location.search, onOpenChange]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onOpenChange]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  if (!open) return null;

  const close = () => onOpenChange(false);

  return (
    <>
      <button
        type="button"
        className="site-header-mobile-menu__backdrop"
        aria-label="Close menu"
        onClick={close}
      />
      <div
        id="site-header-mobile-menu"
        className="site-header-mobile-menu__panel"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
      >
        <nav className="site-header-mobile-menu__nav" aria-label="Main">
          {SITE_HEADER_NAV.map((item) => (
            <SiteHeaderNavLink
              key={item.label}
              item={item}
              className="site-header-mobile-menu__link"
              onNavigate={close}
            />
          ))}
        </nav>
        <Link
          to="/reservations"
          className="site-header-book site-header-mobile-menu__book"
          onClick={close}
        >
          Book now
        </Link>
      </div>
    </>
  );
}