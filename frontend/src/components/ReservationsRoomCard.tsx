import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Cottage } from '../types';
import { COTTAGE_AMENITIES, cottageDisplayName, cottageProseText } from '../data/cottagesFallback';
import { ReservationsCancellationPolicy } from './ReservationsCancellationPolicy';
import { mediaUrl } from '../lib/mediaUrl';

type Tab = 'rates' | 'amenities' | 'photos';

function formatInr(n: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
}

function GuestMetaIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 12a4 4 0 100-8 4 4 0 000 8zm-7 9a7 7 0 0114 0H5z" />
    </svg>
  );
}

function BedroomIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <path d="M3 12V8a2 2 0 012-2h14a2 2 0 012 2v4M3 12v8M21 12v8M3 12h18M7 12v4m10-4v4" />
    </svg>
  );
}

const RATE_INCLUSIONS = [
  'Farm breakfast included',
  'Pool & walking trail access',
  'Estate experiences on request',
] as const;

function CottageHeroPrice({ pricePerNight, nights }: { pricePerNight: number; nights: number }) {
  const taxesPerNight = Math.round(pricePerNight * 0.18);
  const staySubtotal = nights > 0 ? pricePerNight * nights : 0;
  const stayTaxes = nights > 0 ? taxesPerNight * nights : 0;

  return (
    <div className="reservations-room-card__hero-price">
      <p className="reservations-room-card__from-line">
        <span className="reservations-room-card__from-label">From</span>
        <span className="reservations-room-card__price-amount">{formatInr(pricePerNight)}</span>
        <span className="reservations-room-card__price-unit">INR / Night</span>
      </p>
      <p className="reservations-room-card__taxes-line">
        Plus {formatInr(taxesPerNight)} In Taxes &amp; Fees/Night
      </p>
      {nights > 1 && (
        <p className="reservations-room-card__stay-total">
          {formatInr(staySubtotal)} for {nights} nights
          <span className="block text-xs mt-0.5 opacity-90">Plus {formatInr(stayTaxes)} taxes &amp; fees</span>
        </p>
      )}
    </div>
  );
}

function CottageRateBookPrice({ pricePerNight, nights }: { pricePerNight: number; nights: number }) {
  const taxesPerNight = Math.round(pricePerNight * 0.18);
  const staySubtotal = nights > 0 ? pricePerNight * nights : 0;
  const stayTaxes = nights > 0 ? taxesPerNight * nights : 0;

  return (
    <div className="text-right">
      <p className="reservations-room-card__from-line reservations-room-card__from-line--compact justify-end">
        <span className="reservations-room-card__price-amount">{formatInr(pricePerNight)}</span>
        <span className="reservations-room-card__price-unit">INR / Night</span>
      </p>
      <p className="reservations-room-card__taxes-line text-right">Plus taxes / night</p>
      {nights > 0 && (
        <p className="mt-2 text-sm font-semibold text-forest-950 tabular-nums">
          {formatInr(staySubtotal)}{' '}
          <span className="font-normal text-forest-600">
            for {nights} night{nights > 1 ? 's' : ''}
          </span>
        </p>
      )}
      {nights > 0 && (
        <p className="text-xs text-forest-600 tabular-nums">+ {formatInr(stayTaxes)} approx. taxes</p>
      )}
    </div>
  );
}

export function ReservationsRoomCard({
  cottage,
  selected,
  nights,
  onBook,
}: {
  cottage: Cottage;
  selected: boolean;
  nights: number;
  onBook: (slug: string) => void;
}) {
  const [tab, setTab] = useState<Tab>('rates');
  const amenities = cottage.amenities?.length ? cottage.amenities : [...COTTAGE_AMENITIES];
  const photos = (cottage.gallery?.length ? cottage.gallery : cottage.heroImage ? [cottage.heroImage] : []).map(
    (src) => mediaUrl(src),
  );
  const description = cottage.longDescription || cottage.description || '';

  return (
    <article className={`reservations-room-card ${selected ? 'reservations-room-card--selected' : ''}`}>
      <div className="reservations-room-card__hero">
        {cottage.heroImage && (
          <img src={mediaUrl(cottage.heroImage)} alt="" className="reservations-room-card__image" />
        )}
        <div className="reservations-room-card__hero-main">
          <h2 className="reservations-room-card__title">{cottageDisplayName(cottage)}</h2>
          <div className="reservations-room-card__meta">
            <span className="inline-flex items-center gap-1" title="Max guests">
              <GuestMetaIcon />
              {cottage.maxGuests}
            </span>
            <span className="inline-flex items-center gap-1">
              <BedroomIcon />
              {cottage.bedrooms} BHK
            </span>
          </div>
          {cottage.tagline && <p className="reservations-room-card__tagline mt-2">{cottage.tagline}</p>}
        </div>
        <div className="reservations-room-card__hero-aside">
          <span className="reservations-room-card__badge">In high demand! Only 1 cottage left</span>
          <CottageHeroPrice pricePerNight={cottage.pricePerNight} nights={nights} />
        </div>
      </div>

      <div className="reservations-room-card__tabs" role="tablist" aria-label={`${cottage.name} details`}>
        {(
          [
            ['rates', 'Rates'],
            ['amenities', 'Amenities'],
            ['photos', 'Photos'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={
              tab === id ? 'reservations-room-card__tab reservations-room-card__tab--active' : 'reservations-room-card__tab'
            }
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="reservations-room-card__tab-panel">
        {tab === 'rates' && (
          <div className="reservations-rate-row">
            <div className="min-w-0 flex-1">
              <h3 className="reservations-rate-row__heading">
                Cottage stay with farm breakfast &amp; estate access
              </h3>
              <ul className="reservations-rate-inclusions mt-4">
                {RATE_INCLUSIONS.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              {description && (
                <p className="cottage-detail-content__prose mt-4">{cottageProseText(description)}</p>
              )}
              <div className="mt-4 space-y-3 text-sm">
                <p>
                  <Link
                    to={`/cottages/${cottage.slug}`}
                    className="text-forest-800 underline underline-offset-2 hover:text-forest-950"
                  >
                    View cottage details
                  </Link>
                </p>
                <ReservationsCancellationPolicy />
              </div>
            </div>
            <div className="reservations-rate-book shrink-0 flex flex-col items-end">
              <CottageRateBookPrice pricePerNight={cottage.pricePerNight} nights={nights} />
              <button type="button" className="reservations-cta mt-4 w-full sm:w-auto min-w-[9rem]" onClick={() => onBook(cottage.slug)}>
                Book now
              </button>
            </div>
          </div>
        )}

        {tab === 'amenities' && (
          <ul className="grid sm:grid-cols-2 gap-2 text-sm text-forest-700">
            {amenities.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="text-gold-500" aria-hidden>✓</span>
                {item}
              </li>
            ))}
          </ul>
        )}

        {tab === 'photos' && <CottagePhotosOneByOne photos={photos} />}
      </div>
    </article>
  );
}

function CottagePhotosOneByOne({ photos }: { photos: string[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
  }, [photos]);

  if (!photos.length) {
    return <p className="text-sm text-forest-500">No photos available.</p>;
  }

  const last = photos.length - 1;

  return (
    <div className="reservations-room-photos">
      <div className="reservations-room-photos__frame">
        <img
          src={photos[index]}
          alt=""
          className="reservations-room-photos__image"
          loading="lazy"
          decoding="async"
        />
        {photos.length > 1 && (
          <>
            <button
              type="button"
              className="reservations-room-photos__nav reservations-room-photos__nav--prev"
              onClick={() => setIndex((i) => (i <= 0 ? last : i - 1))}
              aria-label="Previous photo"
            >
              ‹
            </button>
            <button
              type="button"
              className="reservations-room-photos__nav reservations-room-photos__nav--next"
              onClick={() => setIndex((i) => (i >= last ? 0 : i + 1))}
              aria-label="Next photo"
            >
              ›
            </button>
          </>
        )}
      </div>
      {photos.length > 1 && (
        <p className="reservations-room-photos__counter" aria-live="polite">
          {index + 1} / {photos.length}
        </p>
      )}
    </div>
  );
}