import { Link, useLocation } from 'react-router-dom';
import type { SiteHeaderNavItem } from '../data/siteHeaderNav';
import { scrollToHomeSection } from '../utils/homeSections';

type NavLinkProps = {
  item: SiteHeaderNavItem;
  className?: string;
  onNavigate?: () => void;
};

export function SiteHeaderNavLink({ item, className = 'site-header-nav__link', onNavigate }: NavLinkProps) {
  const location = useLocation();

  if ('to' in item) {
    return (
      <Link to={item.to} className={className} onClick={onNavigate}>
        {item.label}
      </Link>
    );
  }

  const { homeSectionId, label } = item;

  return (
    <Link
      to="/"
      className={className}
      state={{ scrollTo: homeSectionId }}
      onClick={(e) => {
        if (location.pathname === '/') {
          e.preventDefault();
          scrollToHomeSection(homeSectionId);
        }
        onNavigate?.();
      }}
    >
      {label}
    </Link>
  );
}

export function SiteHeaderNavGroup({
  items,
  className = '',
}: {
  items: SiteHeaderNavItem[];
  className?: string;
}) {
  return (
    <div className={`site-header-nav__group ${className}`.trim()}>
      {items.map((item) => (
        <SiteHeaderNavLink key={item.label} item={item} />
      ))}
    </div>
  );
}
