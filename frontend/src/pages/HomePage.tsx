import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../api';
import type { Cottage } from '../types';
import { COTTAGES_FALLBACK } from '../data/cottagesFallback';

function uniqueCottagesBySlug(list: Cottage[]): Cottage[] {
  const seen = new Set<string>();
  return list.filter((c) => {
    if (seen.has(c.slug)) return false;
    seen.add(c.slug);
    return true;
  });
}
import { HeroSlideshow } from '../components/HeroSlideshow';
import { LocationSection } from '../components/LocationSection';
import { FarmGallerySection } from '../components/FarmGallerySection';
import { LocationAboutSection } from '../components/LocationAboutSection';
import { RegionExploreSection } from '../components/RegionExploreSection';
import { FarmExperiencesSection } from '../components/FarmExperiencesSection';
import { CottagesShowcase } from '../components/CottagesShowcase';
import { ReturnToWhatIsRealSection } from '../components/ReturnToWhatIsRealSection';
import { SoilToPlateSection } from '../components/SoilToPlateSection';
import { ThreeWaysToStaySection } from '../components/ThreeWaysToStaySection';
import { MotherNatureSection } from '../components/MotherNatureSection';
import { TogetherAtMashpiSection } from '../components/TogetherAtMashpiSection';
import { scrollToHomeSection } from '../utils/homeSections';

export function HomePage() {
  const location = useLocation();
  const [cottages, setCottages] = useState<Cottage[]>([]);
  const [arrival, setArrival] = useState('');
  const [departure, setDeparture] = useState('');
  const [cottageSlug, setCottageSlug] = useState('');
  const [adults, setAdults] = useState(2);
  const [kids, setKids] = useState(0);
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

  const maxGuests = useMemo(() => {
    const selected = cottageSlug ? displayCottages.find((c) => c.slug === cottageSlug) : undefined;
    return selected?.maxGuests ?? Math.max(0, ...displayCottages.map((c) => c.maxGuests));
  }, [cottageSlug, displayCottages]);

  useEffect(() => {
    setAdults((a) => {
      const nextAdults = Math.min(Math.max(1, a), maxGuests);
      setKids((k) => Math.min(k, Math.max(0, maxGuests - nextAdults)));
      return nextAdults;
    });
  }, [maxGuests]);

  const maxAdults = Math.max(1, maxGuests);
  const maxKidsForAdults = Math.max(0, maxGuests - adults);

  const availabilityPath = useMemo(() => {
    const params = new URLSearchParams();
    if (arrival) params.set('checkIn', arrival);
    if (departure) params.set('checkOut', departure);
    if (adults > 0) params.set('adults', String(adults));
    if (kids > 0) params.set('kids', String(kids));
    const qs = params.toString();
    const base = cottageSlug ? `/cottages/${cottageSlug}` : '/cottages';
    return qs ? `${base}?${qs}` : base;
  }, [arrival, departure, cottageSlug, adults, kids]);

  return (
    <>
      <section className="relative h-[min(72vh,720px)] min-h-[280px] sm:min-h-[400px] md:min-h-[520px] overflow-hidden" aria-label="Mashpi Farms estate photos">
        <HeroSlideshow />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/35 to-transparent pointer-events-none" />
      </section>

      <ReturnToWhatIsRealSection
        showReadMore={!storyExpanded}
        onReadMore={() => setStoryExpanded(true)}
      />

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

      <section className="section-pad max-w-7xl mx-auto !pb-12 text-center">
        <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 justify-center items-stretch sm:items-center px-2 sm:px-0">
          <Link to="/cottages" className="btn-primary">
            View cottages
          </Link>
          <Link to="/farm" className="btn-outline">
            Discover the farm
          </Link>
        </div>
      </section>

      <section className="section-pad max-w-7xl mx-auto !pt-0">
        <form
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 bg-white p-4 sm:p-6 md:p-8 border border-forest-800/10 shadow-2xl"
          onSubmit={(e) => e.preventDefault()}
        >
          <p className="sm:col-span-2 lg:col-span-6 ui-label text-gold-500 tracking-widest">
            Plan your escape
          </p>
          <label className="ui-label">
            Arrival
            <input
              type="date"
              value={arrival}
              onChange={(e) => setArrival(e.target.value)}
              className="mt-2 w-full border border-sand-200 px-3 py-2"
            />
          </label>
          <label className="ui-label">
            Departure
            <input
              type="date"
              value={departure}
              min={arrival || undefined}
              onChange={(e) => setDeparture(e.target.value)}
              className="mt-2 w-full border border-sand-200 px-3 py-2"
            />
          </label>
          <label className="ui-label">
            Cottage
            <select
              value={cottageSlug}
              onChange={(e) => setCottageSlug(e.target.value)}
              className="mt-2 w-full border border-sand-200 px-3 py-2"
            >
              <option value="">Any</option>
              {displayCottages.map((c) => (
                <option key={c._id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="ui-label">
            Adults
            <select
              value={adults}
              onChange={(e) => {
                const next = Number(e.target.value);
                setAdults(next);
                setKids((k) => Math.min(k, Math.max(0, maxGuests - next)));
              }}
              className="mt-2 w-full border border-sand-200 px-3 py-2"
            >
              {Array.from({ length: maxAdults }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n} adult{n > 1 ? 's' : ''}
                </option>
              ))}
            </select>
          </label>
          <label className="ui-label">
            Kids
            <select
              value={kids}
              onChange={(e) => setKids(Number(e.target.value))}
              className="mt-2 w-full border border-sand-200 px-3 py-2"
            >
              {Array.from({ length: maxKidsForAdults + 1 }, (_, i) => i).map((n) => (
                <option key={n} value={n}>
                  {n === 0 ? 'No children' : `${n} child${n > 1 ? 'ren' : ''}`}
                </option>
              ))}
            </select>
          </label>
          <Link
            to={availabilityPath}
            className="btn-primary self-stretch sm:self-end text-center col-span-1 sm:col-span-2 lg:col-span-1"
          >
            Check availability
          </Link>
        </form>
      </section>

      <RegionExploreSection />

      <FarmExperiencesSection />

      <FarmGallerySection />

      <CottagesShowcase cottages={displayCottages} />

      <LocationSection />
    </>
  );
}