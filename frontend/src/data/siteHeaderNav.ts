export const HOME_ABOUT_SECTION_ID = 'home-hero-farm-intro';
export const HOME_GALLERY_SECTION_ID = 'property-gallery';

export type SiteHeaderNavItem =
  | { label: string; homeSectionId: string }
  | { label: string; to: string };

export const SITE_HEADER_NAV: SiteHeaderNavItem[] = [
  { label: 'About Us', homeSectionId: HOME_ABOUT_SECTION_ID },
  { label: 'Resort', to: '/resort' },
  { label: 'Cottages', to: '/cottages' },
  { label: 'Gallery', homeSectionId: HOME_GALLERY_SECTION_ID },
  { label: 'Tariff', to: '/reservations' },
];