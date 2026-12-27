import { HOME_PAGE_FALLBACK } from '../data/homePageFallback';
import { resolveHomeHeroVideoPath } from '../data/homeHeroVideo';
import type { HomePageContent } from '../types/homePage';

export function mergeHomePageContent(api: Partial<HomePageContent> | null | undefined): HomePageContent {
  if (!api) {
    return {
      ...HOME_PAGE_FALLBACK,
      heroVideo: resolveHomeHeroVideoPath(HOME_PAGE_FALLBACK.heroVideo),
    };
  }
  return {
    heroVideo: resolveHomeHeroVideoPath(api.heroVideo?.trim() || HOME_PAGE_FALLBACK.heroVideo),
    heroVideoAriaLabel: api.heroVideoAriaLabel?.trim() || HOME_PAGE_FALLBACK.heroVideoAriaLabel,
    galleryTitle: api.galleryTitle?.trim() || HOME_PAGE_FALLBACK.galleryTitle,
    galleryPhotos: api.galleryPhotos?.length ? api.galleryPhotos : HOME_PAGE_FALLBACK.galleryPhotos,
    experiencesSectionTitle:
      api.experiencesSectionTitle?.trim() || HOME_PAGE_FALLBACK.experiencesSectionTitle,
    experiencesSlides: api.experiencesSlides?.length
      ? api.experiencesSlides
      : HOME_PAGE_FALLBACK.experiencesSlides,
    showcaseSectionTitle:
      api.showcaseSectionTitle?.trim() || HOME_PAGE_FALLBACK.showcaseSectionTitle,
    showcaseSectionLead:
      api.showcaseSectionLead?.trim() || HOME_PAGE_FALLBACK.showcaseSectionLead,
    showcaseSlides: api.showcaseSlides?.length
      ? api.showcaseSlides
      : HOME_PAGE_FALLBACK.showcaseSlides,
  };
}