import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';
import type { Cottage } from '../types';
import { CottageDescriptionBlock } from '../components/CottageDescriptionBlock';
import { CottageDetailBookingAside } from '../components/CottageDetailBookingAside';
import { CottageDetailBookingProvider } from '../components/CottageDetailBookingContext';
import { CottageDetailMobileBooking } from '../components/CottageDetailMobileBooking';
import { CottageDetailHeroGrid } from '../components/CottageDetailHeroGrid';
import { CottagePropertyAmenities } from '../components/CottagePropertyAmenities';
import { CottageThingsToKnow } from '../components/CottageThingsToKnow';
import { CottagesShowcase } from '../components/CottagesShowcase';
import { HomePhotosSection } from '../components/HomePhotosSection';
import { HowToReachSection } from '../components/HowToReachSection';
import { COTTAGES_FALLBACK, getCottageBySlug, normalizeCottage } from '../data/cottagesFallback';

function uniqueCottagesBySlug(list: Cottage[]): Cottage[] {
  const seen = new Set<string>();
  return list.filter((c) => {
    if (seen.has(c.slug)) return false;
    seen.add(c.slug);
    return true;
  });
}

export function CottageDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [cottage, setCottage] = useState<Cottage | null>(null);
  const [showcaseCottages, setShowcaseCottages] = useState<Cottage[]>(COTTAGES_FALLBACK);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getCottages()
      .then((list) => {
        const source = list.length ? list : COTTAGES_FALLBACK;
        setShowcaseCottages(uniqueCottagesBySlug(source));
      })
      .catch(() => setShowcaseCottages(uniqueCottagesBySlug(COTTAGES_FALLBACK)));
  }, []);

  useEffect(() => {
    if (!slug) return;
    setError('');

    api
      .getCottage(slug)
      .then((c) => setCottage(normalizeCottage(c)))
      .catch(() => {
        const fallback = getCottageBySlug(slug);
        if (fallback) {
          setCottage(fallback);
        } else {
          setError('This cottage could not be found.');
        }
      });
  }, [slug]);

  if (error) {
    return (
      <div className="section-pad max-w-3xl mx-auto">
        <p className="text-red-700">{error}</p>
        <Link to="/cottages" className="btn-primary mt-6 inline-block">
          All cottages
        </Link>
      </div>
    );
  }

  if (!cottage) {
    return <div className="cottage-detail-page section-pad text-center">Loading cottage…</div>;
  }

  return (
    <CottageDetailBookingProvider cottage={cottage}>
      <div className="cottage-detail-page cottage-detail-page--airbnb cottage-detail-page--mobile-booking-bar">
        <CottageDetailHeroGrid cottage={cottage} />
        <section className="cottage-detail-shell section-pad max-w-7xl mx-auto">
          <div className="cottage-detail-layout">
            <aside
              className="cottage-detail-layout__aside cottage-detail-layout__span-all hidden lg:block lg:self-start"
              aria-label="Booking"
            >
              <CottageDetailBookingAside />
            </aside>

            <div className="cottage-detail-layout__span-all">
              <CottageDescriptionBlock cottage={cottage} />
            </div>

            <div className="cottage-detail-layout__span-all">
              <CottagePropertyAmenities cottage={cottage} />
            </div>
          </div>

        <CottageThingsToKnow cottage={cottage} className="cottage-detail-layout__full" />
        </section>

        <HomePhotosSection />
        <CottagesShowcase cottages={showcaseCottages.length ? showcaseCottages : COTTAGES_FALLBACK} />
        <HowToReachSection />

        <CottageDetailMobileBooking />
      </div>
    </CottageDetailBookingProvider>
  );
}