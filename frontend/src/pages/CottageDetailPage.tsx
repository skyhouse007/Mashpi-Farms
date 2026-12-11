import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';
import type { Cottage } from '../types';
import { CottageDetailHeroSlider } from '../components/CottageDetailHeroSlider';
import { FaqAccordion } from '../components/FaqAccordion';
import {
  COTTAGE_AMENITIES,
  cottageDisplayName,
  cottagePhotoUrls,
  cottageProseText,
  getCottageBySlug,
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
      .then(setCottage)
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

  const photos = cottagePhotoUrls(cottage);

  return (
    <>
      <CottageDetailHeroSlider photos={photos} cottageName={cottage.name} />

      <section className="cottage-detail-content section-pad max-w-7xl mx-auto">
        <header className="cottage-detail-content__header mb-10 sm:mb-12 md:mb-14">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
            <h1 className="heading-display">{cottageDisplayName(cottage)}</h1>
            <Link to="/reservations" className="site-header-book self-start sm:self-auto">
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
          </div>

          <div className="cottage-detail-content__amenities">
            <h2 className="reservations-rate-row__heading mb-4 sm:mb-6">Amenities</h2>
            <ul className="grid sm:grid-cols-2 text-forest-700">
              {COTTAGE_AMENITIES.map((a) => (
                <li key={a} className="flex gap-2">
                  <span className="text-gold-500">✓</span>
                  {a}
                </li>
              ))}
            </ul>
          </div>

          <div id="faq" className="cottage-detail-content__faq">
            <h2 className="reservations-rate-row__heading mb-4 sm:mb-6">Frequently asked questions</h2>
            <p className="text-sm text-forest-600 mb-6">
              Everything guests ask before arriving at {cottage.name}.
            </p>
            <FaqAccordion faqs={cottage.faqs || []} />
          </div>
        </div>
      </section>
    </>
  );
}