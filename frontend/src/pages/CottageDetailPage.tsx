import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';
import type { Cottage } from '../types';
import { FaqAccordion } from '../components/FaqAccordion';
import { BookingPanel } from '../components/BookingPanel';
import {
  COTTAGE_AMENITIES,
  cottageDisplayName,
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

  return (
    <>
      <section className="relative h-[50vh] min-h-[280px] sm:min-h-[440px]">
        <img src={cottage.heroImage} alt={cottage.name} className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950/80 to-transparent" />
        <div className="relative h-full flex flex-col justify-end section-pad max-w-7xl mx-auto">
          <Link to="/cottages" className="text-sand-200/80 text-sm mb-4 hover:text-gold-400">
            ← Cottages
          </Link>
          <h1 className="heading-display text-sand-50">{cottageDisplayName(cottage)}</h1>
          <p className="text-base sm:text-xl text-sand-100/90 mt-3 font-display italic">{cottage.tagline}</p>
        </div>
      </section>

      <section className="cottage-detail-content section-pad max-w-7xl mx-auto grid lg:grid-cols-3 gap-8 lg:gap-16">
        <div className="lg:col-span-2 space-y-12">
          <div>
            <h2 className="reservations-rate-row__heading mb-4">Welcome to {cottage.name}</h2>
            <p className="cottage-detail-content__prose">
              {cottageProseText(cottage.longDescription || cottage.description || '')}
            </p>
          </div>

          <div>
            <h2 className="reservations-rate-row__heading mb-4 sm:mb-6">Amenities</h2>
            <ul className="grid sm:grid-cols-2 gap-2 text-sm text-forest-700">
              {COTTAGE_AMENITIES.map((a) => (
                <li key={a} className="flex gap-2">
                  <span className="text-gold-500">✓</span>
                  {a}
                </li>
              ))}
            </ul>
          </div>

          {(cottage.gallery || []).length > 0 && (
            <div className="grid grid-cols-2 gap-4">
              {cottage.gallery!.map((src) => (
                <img key={src} src={src} alt="" className="w-full h-48 object-cover" />
              ))}
            </div>
          )}

          <div id="faq">
            <h2 className="reservations-rate-row__heading mb-4 sm:mb-6">Frequently asked questions</h2>
            <p className="text-sm text-forest-600 mb-6">
              Everything guests ask before arriving at {cottage.name}.
            </p>
            <FaqAccordion faqs={cottage.faqs || []} />
          </div>
        </div>

        <div>
          <BookingPanel cottage={cottage} />
        </div>
      </section>
    </>
  );
}