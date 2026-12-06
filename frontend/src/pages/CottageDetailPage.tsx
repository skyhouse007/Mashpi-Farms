import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';
import type { Cottage } from '../types';
import { FaqAccordion } from '../components/FaqAccordion';
import { BookingPanel } from '../components/BookingPanel';
import { getCottageBySlug } from '../data/cottagesFallback';

export function CottageDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [cottage, setCottage] = useState<Cottage | null>(null);
  const [error, setError] = useState('');
  const [previewOnly, setPreviewOnly] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setError('');
    setPreviewOnly(false);

    api
      .getCottage(slug)
      .then((data) => {
        setCottage(data);
        setPreviewOnly(false);
      })
      .catch(() => {
        const fallback = getCottageBySlug(slug);
        if (fallback) {
          setCottage(fallback);
          setPreviewOnly(true);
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
      {previewOnly && (
        <div className="bg-gold-400/20 border-b border-gold-400/40 text-center py-3 px-4 text-xs sm:text-sm text-forest-800 leading-relaxed">
          Preview mode — start the backend (<code className="text-xs">cd backend && npm run dev</code>) and{' '}
          <code className="text-xs">npm run seed</code> to enable live availability and booking.
        </div>
      )}
      <section className="relative h-[50vh] min-h-[280px] sm:min-h-[440px]">
        <img src={cottage.heroImage} alt={cottage.name} className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950/80 to-transparent" />
        <div className="relative h-full flex flex-col justify-end section-pad max-w-7xl mx-auto">
          <Link to="/cottages" className="text-sand-200/80 text-sm mb-4 hover:text-gold-400">
            ← Cottages
          </Link>
          <h1 className="heading-display text-sand-50">{cottage.name}</h1>
          <p className="text-base sm:text-xl text-sand-100/90 mt-3 font-display italic">{cottage.tagline}</p>
        </div>
      </section>

      <section className="section-pad max-w-7xl mx-auto grid lg:grid-cols-3 gap-8 lg:gap-16">
        <div className="lg:col-span-2 space-y-12">
          <div>
            <h2 className="font-display text-3xl text-forest-950 mb-4">The residence</h2>
            <p className="text-forest-700 leading-relaxed whitespace-pre-line">
              {cottage.longDescription || cottage.description}
            </p>
          </div>

          <div>
            <h2 className="font-display text-3xl text-forest-950 mb-6">Amenities</h2>
            <ul className="grid sm:grid-cols-2 gap-3">
              {(cottage.amenities || []).map((a) => (
                <li key={a} className="flex gap-2 text-forest-700 text-sm">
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
            <h2 className="font-display text-3xl text-forest-950 mb-6">Frequently asked questions</h2>
            <p className="text-sm text-forest-600 mb-6">
              Everything guests ask before arriving at {cottage.name}.
            </p>
            <FaqAccordion faqs={cottage.faqs || []} />
          </div>
        </div>

        <div>
          <BookingPanel cottage={cottage} bookingDisabled={previewOnly} />
        </div>
      </section>
    </>
  );
}