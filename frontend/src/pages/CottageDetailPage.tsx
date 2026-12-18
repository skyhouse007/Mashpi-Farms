import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';
import type { Cottage } from '../types';
import { CottageDetailAmenities } from '../components/CottageDetailAmenities';
import { CottageDetailGallery } from '../components/CottageDetailGallery';
import { CottageDetailHeroSlider } from '../components/CottageDetailHeroSlider';
import { FaqAccordion } from '../components/FaqAccordion';
import {
  cottageDisplayName,
  cottageProseText,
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

  if (!cottage) return <div className="section-pad text-center">Loading cottage…</div>;

  return (
    <>
      <CottageDetailHeroSlider cottageSlug={cottage.slug} cottageName={cottage.name} />

      <section className="cottage-detail-content section-pad max-w-7xl mx-auto">
        <header className="cottage-detail-content__header mb-10 sm:mb-12 md:mb-14">
          <div className="cottage-detail-content__header-row flex flex-row items-end justify-between gap-3 sm:gap-8">
            <h1 className="heading-display min-w-0 flex-1">{cottageDisplayName(cottage)}</h1>
            <Link to={`/reservations?cottage=${encodeURIComponent(cottage.slug)}`} className="site-header-book shrink-0">
              Book now
            </Link>
          </div>
        </header>

        <div className="w-full space-y-12">
          <div className="cottage-detail-content__intro">
            <h2 className="reservations-rate-row__heading mb-4 sm:mb-5">Welcome to {cottage.name}</h2>
            <p className="cottage-detail-content__prose">
              {cottageProseText(cottage.longDescription || cottage.description || '')}
            </p>
            <CottageDetailGallery cottage={cottage} />
          </div>

          <CottageDetailAmenities cottage={cottage} />

          <div id="faq" className="cottage-detail-content__faq">
            <h2 className="reservations-rate-row__heading mb-4 sm:mb-6">Frequently asked questions</h2>
            <p className="text-sm text-forest-600 mb-6">
              Everything guests ask before arriving at {cottage.name}.
            </p>
            <FaqAccordion faqs={cottage.faqs || []} />
          </div>

          <div className="cottage-detail-content__cta">
            <Link to={`/reservations?cottage=${encodeURIComponent(cottage.slug)}`} className="site-header-book">
              Book now
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}