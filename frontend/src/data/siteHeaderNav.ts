import { HOME_COTTAGES_SECTION_ID } from '../utils/homeSections';

export const HOME_ABOUT_SECTION_ID = 'home-hero-farm-intro';

export type SiteHeaderNavItem =
  | { label: string; homeSectionId: string }
  | { label: string; to: string };

export const SITE_HEADER_NAV: SiteHeaderNavItem[] = [
  { label: 'About Us', homeSectionId: HOME_ABOUT_SECTION_ID },
  { label: 'Resort', to: '/resort' },
  { label: 'Cottages', homeSectionId: HOME_COTTAGES_SECTION_ID },
  { label: 'Gallery', to: '/resort' },
  { label: 'Tariff', to: '/reservations' },
];

/** Balanced around the centered logo on large screens. */
export const SITE_HEADER_NAV_LEFT = SITE_HEADER_NAV.slice(0, 3);
export const SITE_HEADER_NAV_RIGHT = SITE_HEADER_NAV.slice(3);