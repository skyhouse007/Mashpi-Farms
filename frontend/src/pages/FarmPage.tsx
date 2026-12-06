import { useEffect, useState } from 'react';
import { api } from '../api';
import type { Farm } from '../types';
import { FARM_LOCATION } from '../data/farmLocation';

export function FarmPage() {
  const [farm, setFarm] = useState<Farm | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getFarm()
      .then(setFarm)
      .catch((e) => setError(e.message));
  }, []);

  if (error) {
    return (
      <div className="section-pad max-w-3xl mx-auto">
        <p className="text-red-700">{error}. Start the API and run seed.</p>
      </div>
    );
  }

  if (!farm) return <div className="section-pad text-center text-forest-600">Loading estate…</div>;

  return (
    <>
      <section className="relative h-[45vh] min-h-[260px] sm:min-h-[400px]">
        <img src={farm.heroImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-forest-950/50" />
        <div className="relative h-full flex flex-col justify-end section-pad max-w-7xl mx-auto">
          <p className="text-gold-400 text-xs uppercase tracking-[0.35em] mb-3">The estate</p>
          <h1 className="heading-display text-sand-50">{farm.heroTitle}</h1>
        </div>
      </section>

      <section className="section-pad max-w-7xl mx-auto grid lg:grid-cols-3 gap-16">
        <div className="lg:col-span-2">
          <h2 className="font-display text-3xl text-forest-950 mb-6">Living farm</h2>
          <p className="text-forest-700 leading-relaxed text-lg mb-8">{farm.about}</p>
          <blockquote className="border-l-2 border-gold-400 pl-4 sm:pl-6 font-display text-xl sm:text-2xl text-forest-800 italic">
            {farm.philosophy}
          </blockquote>
        </div>
        <div className="bg-forest-900 text-sand-100 p-8">
          <h3 className="text-xs uppercase tracking-widest text-gold-400 mb-4">Location</h3>
          <address className="text-sm leading-relaxed not-italic">
            {farm.location?.address || FARM_LOCATION.full}
          </address>
          <p className="mt-4 text-xs uppercase tracking-widest text-gold-400/90">Plus code</p>
          <p className="text-sm font-mono mt-1">{FARM_LOCATION.plusCode}</p>
          <a
            href={FARM_LOCATION.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-6 text-xs uppercase tracking-widest border-b border-gold-400 pb-1 text-sand-50 hover:text-gold-300"
          >
            Directions on Google Maps
          </a>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="font-display text-3xl text-forest-950 mb-12">Experiences</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {(farm.experiences || []).map((ex) => (
              <div key={ex.title} className="border border-sand-200 p-6">
                <h3 className="font-display text-xl text-forest-950 mb-3">{ex.title}</h3>
                <p className="text-sm text-forest-600 leading-relaxed">{ex.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad max-w-7xl mx-auto">
        <h2 className="font-display text-3xl text-forest-950 mb-8">Sustainability commitments</h2>
        <ul className="grid md:grid-cols-2 gap-4">
          {(farm.sustainability || []).map((item) => (
            <li key={item} className="flex gap-3 text-forest-700">
              <span className="text-gold-500">◆</span>
              {item}
            </li>
          ))}
        </ul>
        <div className="grid md:grid-cols-3 gap-4 mt-16">
          {(farm.gallery || []).map((src) => (
            <img key={src} src={src} alt="" className="w-full h-56 object-cover" />
          ))}
        </div>
      </section>
    </>
  );
}