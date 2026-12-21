import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';
import type { Cottage } from '../types';
import { CottageAboutProperty } from '../components/CottageAboutProperty';
import { CottageAmenityBadges } from '../components/CottageAmenityBadges';
import { CottageDetailAmenities } from '../components/CottageDetailAmenities';
import { CottageDetailGallery } from '../components/CottageDetailGallery';
import { CottageDetailHeroSlider } from '../components/CottageDetailHeroSlider';
import { CottageHouseRules } from '../components/CottageHouseRules';
import { FaqAccordion } from '../components/FaqAccordion';
import {
  bhkLabel,
  cottageAreaSqFt,
  cottageDisplayName,
  cottageTaxesPerNight,
  formatCottageAreaSqFt,
  formatCottagePriceInr,
  getCottageBySlug,
  normalizeCottage,
} from '../data/cottagesFallback';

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

  const areaSqFt = cottageAreaSqFt(cottage);

  return (
    <div className="cottage-detail-page">
      <CottageDetailHeroSlider cottageSlug={cottage.slug} cottageName={cottage.name} />

      <section className="cottage-detail-content section-pad max-w-7xl mx-auto">
        <header className="cottage-detail-content__header mb-10 sm:mb-12 md:mb-14">
          <div className="cottage-detail-content__header-row">
            <div className="cottage-detail-content__header-main">
              <h1 className="heading-display">{cottageDisplayName(cottage)}</h1>
              <p className="cottage-detail-content__room-meta">
                {bhkLabel(cottage.bedrooms)} · {cottage.bedrooms} bedroom{cottage.bedrooms > 1 ? 's' : ''} · Up to{' '}
                {cottage.maxGuests} guests
              </p>
              {cottage.tagline ? (
                <p className="cottage-detail-content__tagline">{cottage.tagline}</p>
              ) : null}
              <p className="cottage-detail-content__scarcity">We have 1 left at this price</p>
            </div>
            <div className="cottage-detail-content__offer">
              <p className="cottage-detail-content__offer-meta">
                Per night · Up to {cottage.maxGuests} guest{cottage.maxGuests > 1 ? 's' : ''}
              </p>
              <p className="cottage-detail-content__offer-price">
                {formatCottagePriceInr(cottage.pricePerNight)}
              </p>
              <p className="cottage-detail-content__offer-taxes">
                + {formatCottagePriceInr(cottageTaxesPerNight(cottage.pricePerNight))} taxes and fees
              </p>
              <Link
                to={`/reservations?cottage=${encodeURIComponent(cottage.slug)}`}
                className="cottage-detail-content__availability-cta site-header-book"
              >
                See availability
                <span className="cottage-detail-content__availability-chevron" aria-hidden>
                  ›
                </span>
              </Link>
            </div>
          </div>
        </header>

        <div className="w-full space-y-12">
          <div className="cottage-detail-content__intro">
            <h2 className="reservations-rate-row__heading mb-4 sm:mb-5">Welcome to {cottage.name}</h2>
            <CottageAmenityBadges amenities={cottage.amenities} />
            <CottageAboutProperty cottage={cottage} />
            {areaSqFt != null && (
              <p className="cottage-detail-content__area">
                <span className="cottage-detail-content__area-label">Total area:</span>{' '}
                {formatCottageAreaSqFt(areaSqFt)}
              </p>
            )}
            <CottageDetailGallery cottage={cottage} />
          </div>

          <CottageDetailAmenities cottage={cottage} />

          <div id="faq" className="cottage-detail-content__faq">
            <h2 className="cottage-faq-section__title">FAQs about {cottage.name}</h2>
            <FaqAccordion faqs={cottage.faqs || []} layout="two-column" />
          </div>

          <CottageHouseRules cottage={cottage} />

          <div className="cottage-detail-content__cta">
            <Link to={`/reservations?cottage=${encodeURIComponent(cottage.slug)}`} className="site-header-book">
              Book now
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}