import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import type { Cottage, Farm } from '../types';
import { COTTAGES_FALLBACK } from '../data/cottagesFallback';
import { HeroSlideshow } from '../components/HeroSlideshow';
import { LocationSection } from '../components/LocationSection';
import { FarmGallerySection } from '../components/FarmGallerySection';
import { CottagesShowcase } from '../components/CottagesShowcase';

export function HomePage() {
  const [cottages, setCottages] = useState<Cottage[]>([]);
  const [farm, setFarm] = useState<Farm | null>(null);
  const [arrival, setArrival] = useState('');
  const [departure, setDeparture] = useState('');
  const [cottageSlug, setCottageSlug] = useState('');
  const [adults, setAdults] = useState(2);
  const [kids, setKids] = useState(0);

  useEffect(() => {
    api
      .getCottages()
      .then((list) => setCottages(list.length ? list : COTTAGES_FALLBACK))
      .catch(() => setCottages(COTTAGES_FALLBACK));
    api.getFarm().then(setFarm).catch(console.error);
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
      <section className="relative h-[min(50vh,520px)] min-h-[200px] sm:min-h-[280px] md:min-h-[360px] overflow-hidden" aria-label="Mashpi Farms estate photos">
        <HeroSlideshow />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/35 to-transparent pointer-events-none" />
      </section>

      <section className="section-pad max-w-7xl mx-auto !pb-12 text-center">
        <h1 className="section-heading max-w-4xl mx-auto">
          {farm?.heroTitle || 'Mashpi Farms'}
        </h1>
        <p className="section-lead mt-6 max-w-2xl mx-auto">
          {farm?.heroSubtitle ||
            'Where rainforest silence meets intentional luxury—three cottages, one living farm.'}
        </p>
        <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 justify-center items-stretch sm:items-center px-2 sm:px-0">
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
          <p className="sm:col-span-2 lg:col-span-6 text-xs uppercase tracking-widest text-gold-500">
            Plan your escape
          </p>
          <label className="text-xs text-forest-600 uppercase">
            Arrival
            <input
              type="date"
              value={arrival}
              onChange={(e) => setArrival(e.target.value)}
              className="mt-2 w-full border border-sand-200 px-3 py-2"
            />
          </label>
          <label className="text-xs text-forest-600 uppercase">
            Departure
            <input
              type="date"
              value={departure}
              min={arrival || undefined}
              onChange={(e) => setDeparture(e.target.value)}
              className="mt-2 w-full border border-sand-200 px-3 py-2"
            />
          </label>
          <label className="text-xs text-forest-600 uppercase">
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
          <label className="text-xs text-forest-600 uppercase">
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
          <label className="text-xs text-forest-600 uppercase">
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

      <section className="section-pad bg-white">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-16 items-center">
          <div className="order-2 lg:order-1">
            <h2 className="section-heading mb-6">
              Luxury that listens to the land
            </h2>
            <p className="text-forest-700 leading-relaxed mb-4">{farm?.about}</p>
            <p className="text-forest-600 italic font-display text-xl">{farm?.philosophy}</p>
            <Link to="/farm" className="section-link">
              Read our story
            </Link>
          </div>
          <img
            src="/images/philosophy-cottage.jpg"
            alt="Mashpi Farms cottage wrapped in flowering vines and tropical gardens"
            className="order-1 lg:order-2 w-full aspect-[4/3] sm:aspect-auto sm:h-[min(520px,70vw)] object-cover shadow-lg"
          />
        </div>
      </section>

      <FarmGallerySection />

      <section className="section-pad bg-white border-t border-sand-200">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-16 items-center">
          <img
            src="/hero/slide-1.jpg"
            alt="Garden pond and palms at Mashpi Farms, near day-trip trails in Karnataka"
            className="w-full aspect-[4/3] sm:aspect-auto sm:h-[min(520px,70vw)] object-cover shadow-lg"
          />
          <div>
            <h2 className="section-heading mb-6">
              Nearby things to do
            </h2>
            <Link to="/nearby" className="section-link">
              Explore the guide
            </Link>
          </div>
        </div>
      </section>

      <CottagesShowcase cottages={displayCottages} />

      <LocationSection />
    </>
  );
}