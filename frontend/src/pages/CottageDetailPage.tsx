import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';
import type { Cottage } from '../types';
import { CottageDescriptionBlock } from '../components/CottageDescriptionBlock';
import { CottageDetailAmenities } from '../components/CottageDetailAmenities';
import { CottageDetailBookingAside } from '../components/CottageDetailBookingAside';
import { CottageDetailBookingProvider } from '../components/CottageDetailBookingContext';
import { CottageDetailMobileBooking } from '../components/CottageDetailMobileBooking';
import { CottageDetailHeroGrid } from '../components/CottageDetailHeroGrid';
import { CottageDetailMeta } from '../components/CottageDetailMeta';
import { CottageListingHighlights } from '../components/CottageListingHighlights';
import { CottageLocationSection } from '../components/CottageLocationSection';
import { CottagePropertyAmenities } from '../components/CottagePropertyAmenities';
import { CottageThingsToKnow } from '../components/CottageThingsToKnow';
import { FaqAccordion } from '../components/FaqAccordion';
import { getCottageBySlug, normalizeCottage } from '../data/cottagesFallback';

export function CottageDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [cottage, setCottage] = useState<Cottage | null>(null);
  const [error, setError] = useState('');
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
            <div className="cottage-detail-layout__main">
              <CottageDetailMeta cottage={cottage} className="cottage-detail-meta--layout" />

              <CottageListingHighlights cottage={cottage} />

            <CottageDescriptionBlock cottage={cottage} />
            <CottagePropertyAmenities />
            <hr className="cottage-detail-divider" />

            <CottageDetailAmenities cottage={cottage} />

            <section id="faq" className="cottage-detail-reviews scroll-mt-28">
              <h2 className="cottage-faq-section__title">What guests are saying</h2>
              <p className="cottage-detail-reviews__lead">
                Questions from past guests — answers from the Mashpi team.
              </p>
              <FaqAccordion faqs={cottage.faqs || []} layout="two-column" />
            </section>

            <CottageLocationSection />
          </div>

          <aside
            className="cottage-detail-layout__aside hidden lg:block lg:sticky lg:top-10 lg:z-30 lg:self-start"
            aria-label="Booking"
          >
            <CottageDetailBookingAside />
          </aside>
        </div>

        <CottageThingsToKnow cottage={cottage} className="cottage-detail-layout__full" />
      </section>
      <CottageDetailMobileBooking />
    </div>
    </CottageDetailBookingProvider>
  );
}