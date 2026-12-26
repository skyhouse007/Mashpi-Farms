import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { SITE_HEADER_NAV, type SiteHeaderNavItem } from '../data/siteHeaderNav';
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

const NAV_LEFT = SITE_HEADER_NAV.slice(0, 2);
const NAV_RIGHT = SITE_HEADER_NAV.slice(2);

type Props = {
  logo: ReactNode;
};

export function SiteHeaderNav({ logo }: Props) {
  return (
    <div className="site-header__center">
      {logo}
      <nav className="site-header-nav" aria-label="Main">
        <div className="site-header-nav__group site-header-nav__group--start">
          {NAV_LEFT.map((item) => (
            <SiteHeaderNavLink key={item.label} item={item} />
          ))}
        </div>
        <div className="site-header-nav__group site-header-nav__group--end">
          {NAV_RIGHT.map((item) => (
            <SiteHeaderNavLink key={item.label} item={item} />
          ))}
        </div>
      </nav>
    </div>
  );
}