import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import type { Cottage } from '../types';
import { COTTAGES_FALLBACK, bhkLabel, cottageDisplayName } from '../data/cottagesFallback';
import { mediaUrl } from '../lib/mediaUrl';

function formatInr(n: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(
    n
  );
}

export function CottagesPage() {
  const [cottages, setCottages] = useState<Cottage[]>([]);
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    api
      .getCottages()
      .then((list) => {
        if (list.length > 0) {
          setCottages(list);
          setUsingFallback(false);
        } else {
          setCottages(COTTAGES_FALLBACK);
          setUsingFallback(true);
        }
      })
      .catch(() => {
        setCottages(COTTAGES_FALLBACK);
        setUsingFallback(true);
      });
  }, []);

  const display = cottages.length > 0 ? cottages : COTTAGES_FALLBACK;

  return (
    <div className="section-pad max-w-7xl mx-auto">
      <p className="text-xs uppercase tracking-widest text-gold-500 mb-2">Stay</p>
      <h1 className="heading-display mb-6">Our cottages</h1>
      <p className="text-lg text-forest-600 max-w-2xl mb-4">
        Three private residences on the estate—<strong className="font-medium text-forest-900">one 2 BHK</strong>{' '}
        and <strong className="font-medium text-forest-900">two 1 BHK</strong> cottages—each curated for privacy,
        craft, and communion with Mashpi&apos;s wild edges.
      </p>
      {usingFallback && (
        <p className="text-sm text-forest-500 mb-12">
          Showing preview listings. Start the backend and run <code className="text-xs bg-sand-100 px-1">npm run seed</code>{' '}
          for live booking.
        </p>
      )}
      {!usingFallback && <div className="mb-12" />}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-16">
        {display.map((c) => (
          <Link
            key={`summary-${c._id}`}
            to={`/cottages/${c.slug}`}
            className="border border-sand-200 bg-white p-6 flex flex-col text-left hover:border-forest-600 hover:shadow-md transition group"
          >
            <p className="text-xs uppercase tracking-widest text-gold-500">{bhkLabel(c.bedrooms)}</p>
            <h2 className="font-display text-2xl text-forest-950 mt-2 group-hover:text-forest-700">
              {cottageDisplayName(c)}
            </h2>
            <p className="text-sm text-forest-600 mt-3 flex-1 leading-relaxed">
              {c.tagline?.replace(/^\d BHK ·\s*/i, '') || c.description}
            </p>
            <p className="text-xs uppercase tracking-wide text-forest-500 mt-4">
              Up to {c.maxGuests} guests · from {formatInr(c.pricePerNight)}/night
            </p>
          </Link>
        ))}
      </div>

      <div className="space-y-20">
        {display.map((c, i) => (
          <article
            key={c._id}
            className={`grid lg:grid-cols-2 gap-8 lg:gap-12 items-center ${i % 2 === 1 ? 'lg:[&>*:first-child]:order-2' : ''}`}
          >
            <Link to={`/cottages/${c.slug}`} className="block overflow-hidden">
              <img
                src={mediaUrl(c.heroImage)}
                alt={c.name}
                className="w-full aspect-[4/3] sm:aspect-auto sm:h-[420px] object-cover hover:scale-[1.02] transition duration-700"
              />
            </Link>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-gold-500 mb-2">{bhkLabel(c.bedrooms)}</p>
              <h2 className="font-display text-4xl text-forest-950 mb-4">{cottageDisplayName(c)}</h2>
              <p className="text-forest-600 mb-6">{c.description}</p>
              <ul className="flex flex-wrap gap-3 mb-6">
                <li className="text-xs uppercase tracking-wide bg-forest-800 text-sand-50 px-3 py-1">
                  {bhkLabel(c.bedrooms)}
                </li>
                <li className="text-xs uppercase tracking-wide bg-sand-100 px-3 py-1">
                  {c.bedrooms} bedroom{c.bedrooms > 1 ? 's' : ''}
                </li>
                <li className="text-xs uppercase tracking-wide bg-sand-100 px-3 py-1">
                  Up to {c.maxGuests} guests
                </li>
                <li className="text-xs uppercase tracking-wide bg-sand-100 px-3 py-1">
                  Check-in {c.checkInTime}
                </li>
              </ul>
              <p className="font-display text-2xl text-forest-900 mb-6">{formatInr(c.pricePerNight)} per night</p>
              <Link to={`/cottages/${c.slug}`} className="btn-primary">
                Book &amp; read FAQ
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}