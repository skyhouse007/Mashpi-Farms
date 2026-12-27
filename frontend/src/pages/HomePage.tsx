import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../api';
import type { Cottage } from '../types';
import { COTTAGES_FALLBACK } from '../data/cottagesFallback';
import { HeroSlideshow } from '../components/HeroSlideshow';
import { HomeHeroFarmIntroSection } from '../components/HomeHeroFarmIntroSection';
import { HomePhotosSection } from '../components/HomePhotosSection';
import { HomeExperiencesSliderSection } from '../components/experiences/HomeExperiencesSliderSection';
import { CottagesShowcase } from '../components/CottagesShowcase';
import { HomeShowcaseVideoSection } from '../components/HomeShowcaseVideoSection';
import { HowToReachSection } from '../components/HowToReachSection';
import { TimeForTheSoulSection } from '../components/TimeForTheSoulSection';
import { scrollToHomeSection } from '../utils/homeSections';
import { mergeHomePageContent } from '../lib/mergeHomePageContent';
import { HOME_PAGE_FALLBACK } from '../data/homePageFallback';
import type { HomePageContent } from '../types/homePage';

function uniqueCottagesBySlug(list: Cottage[]): Cottage[] {
  const seen = new Set<string>();
  return list.filter((c) => {
    if (seen.has(c.slug)) return false;
    seen.add(c.slug);
    return true;
  });
}

export function HomePage() {
  const location = useLocation();
  const [cottages, setCottages] = useState<Cottage[]>([]);
  const [homeContent, setHomeContent] = useState<HomePageContent>(HOME_PAGE_FALLBACK);
  useEffect(() => {
    const scrollTo = (location.state as { scrollTo?: string } | null)?.scrollTo;
    if (!scrollTo) return;
    const timer = window.setTimeout(() => {
      scrollToHomeSection(scrollTo);
      window.history.replaceState({}, '', '/');
    }, 120);
    return () => window.clearTimeout(timer);
  }, [location.state]);

  useEffect(() => {
    api
      .getHome()
      .then((doc) => setHomeContent(mergeHomePageContent(doc)))
      .catch(() => setHomeContent(HOME_PAGE_FALLBACK));
  }, []);

  useEffect(() => {
    api
      .getCottages()
      .then((list) => {
        const source = list.length ? list : COTTAGES_FALLBACK;
        setCottages(uniqueCottagesBySlug(source));
      })
      .catch(() => setCottages(uniqueCottagesBySlug(COTTAGES_FALLBACK)));
  }, []);

  const displayCottages = cottages.length ? cottages : COTTAGES_FALLBACK;

  return (
    <>
      <HeroSlideshow
        videoPath={homeContent.heroVideo}
        ariaLabel={homeContent.heroVideoAriaLabel}
      >
        <div className="absolute inset-x-0 bottom-0 z-10 h-28 bg-gradient-to-t from-black/35 to-transparent pointer-events-none" />
      </HeroSlideshow>

      <HomeHeroFarmIntroSection />

      <HomePhotosSection
        galleryTitle={homeContent.galleryTitle}
        galleryPhotos={homeContent.galleryPhotos}
        experiencesSectionTitle={homeContent.experiencesSectionTitle}
        showPropertyCarousel={false}
        showResortViewer
      />

      <HomeExperiencesSliderSection slides={homeContent.experiencesSlides} />

      <CottagesShowcase cottages={displayCottages} />

      <HomeShowcaseVideoSection
        sectionTitle={homeContent.showcaseSectionTitle}
        sectionLead={homeContent.showcaseSectionLead}
        slides={homeContent.showcaseSlides}
      />

      <HowToReachSection />

      <TimeForTheSoulSection />
    </>
  );
}