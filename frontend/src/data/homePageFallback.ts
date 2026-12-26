import { HOME_PHOTOS, HOME_GALLERY_TITLE } from './homePhotos';
import {
  HOME_EXPERIENCES_SLIDER_TITLE,
  HOME_EXPERIENCES_SLIDES,
} from './homeExperiencesSlider';
import {
  HOME_SHOWCASE_SECTION_LEAD,
  HOME_SHOWCASE_SECTION_TITLE,
  HOME_SHOWCASE_SLIDES,
} from './homeShowcaseSlides';
import type { HomePageContent } from '../types/homePage';

export const HOME_PAGE_FALLBACK: HomePageContent = {
  heroVideo: '/hero/hero-fresh.mov',
  heroVideoAriaLabel: 'Mashpi Farms cottage amid greenery',
  galleryTitle: HOME_GALLERY_TITLE,
  galleryPhotos: HOME_PHOTOS,
  experiencesSectionTitle: HOME_EXPERIENCES_SLIDER_TITLE,
  experiencesSlides: HOME_EXPERIENCES_SLIDES,
  showcaseSectionTitle: HOME_SHOWCASE_SECTION_TITLE,
  showcaseSectionLead: HOME_SHOWCASE_SECTION_LEAD,
  showcaseSlides: HOME_SHOWCASE_SLIDES,
};