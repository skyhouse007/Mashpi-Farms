import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../api';
import type { Cottage } from '../types';
import { COTTAGES_FALLBACK } from '../data/cottagesFallback';
import { HeroSlideshow } from '../components/HeroSlideshow';
import { HeroBrandMomentSection } from '../components/HeroBrandMomentSection';
import { HomePhotosSection } from '../components/HomePhotosSection';
import { LuxuryOfRestSection } from '../components/LuxuryOfRestSection';
import { HomePhilosophySection } from '../components/HomePhilosophySection';
import { LocationAboutSection } from '../components/LocationAboutSection';
import { CottagesShowcase } from '../components/CottagesShowcase';
import { HomeShowcaseVideoSection } from '../components/HomeShowcaseVideoSection';
import { TimeForTheSoulSection } from '../components/TimeForTheSoulSection';
import { ReturnToWhatIsRealSection } from '../components/ReturnToWhatIsRealSection';
import { SoilToPlateSection } from '../components/SoilToPlateSection';
import { ThreeWaysToStaySection } from '../components/ThreeWaysToStaySection';
import { MotherNatureSection } from '../components/MotherNatureSection';
import { TogetherAtMashpiSection } from '../components/TogetherAtMashpiSection';
import { HomeQueryPanel } from '../components/HomeQueryPanel';
import { scrollToHomeSection } from '../utils/homeSections';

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
  const [storyExpanded, setStoryExpanded] = useState(false);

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
      <HomeQueryPanel />

      <HeroSlideshow>
        <div className="absolute inset-x-0 bottom-0 z-10 h-28 bg-gradient-to-t from-black/35 to-transparent pointer-events-none" />
      </HeroSlideshow>

      <HeroBrandMomentSection />

      <HomePhotosSection />

      <HomePhilosophySection />

      <ReturnToWhatIsRealSection
        showReadMore={!storyExpanded}
        onReadMore={() => setStoryExpanded(true)}
      />

      <LuxuryOfRestSection />

      {storyExpanded && (
        <>
          <SoilToPlateSection />
          <TogetherAtMashpiSection />
          <MotherNatureSection />
          <ThreeWaysToStaySection />
          <LocationAboutSection />
          <div className="section-pad !pt-0 bg-sand-50 border-t border-sand-200 text-center">
            <button
              type="button"
              onClick={() => setStoryExpanded(false)}
              className="text-xs uppercase tracking-widest text-forest-600 hover:text-forest-900 border-b border-sand-300 pb-0.5"
            >
              Read less
            </button>
          </div>
        </>
      )}

      <CottagesShowcase cottages={displayCottages} />

      <HomeShowcaseVideoSection />

      <TimeForTheSoulSection />
    </>
  );
}