import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Cottage } from '../types';
import {
  cottageAmenitySlides,
  cottageDisplayName,
  cottageHeroVideoPath,
  cottageProseText,
} from '../data/cottagesFallback';
import { CottageDetailSlideshow } from './CottageDetailSlideshow';
import { OptimizedBackgroundVideo } from './OptimizedBackgroundVideo';
import { ReservationsCancellationPolicy } from './ReservationsCancellationPolicy';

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
  const amenitySlides = useMemo(() => cottageAmenitySlides(cottage), [cottage]);
  const photoSlides = useMemo(() => {
    const paths = cottage.gallery?.length
      ? cottage.gallery
      : cottage.heroImage
        ? [cottage.heroImage]
        : [];
    return paths.map((src, index) => ({
      src,
      alt: index === 0 ? `${cottage.name} at Mashpi Farms` : '',
    }));
  }, [cottage]);
  const description = cottage.longDescription || cottage.description || '';

  return (
    <article className={`reservations-room-card ${selected ? 'reservations-room-card--selected' : ''}`}>
      <div className="reservations-room-card__hero">
        <div className="reservations-room-card__hero-media">
          <OptimizedBackgroundVideo
            videoPath={cottageHeroVideoPath(cottage.slug)}
            videoClassName="reservations-room-card__video"
            ariaLabel={`${cottageDisplayName(cottage)} at Mashpi Farms`}
            loadRootMargin="200px 0px"
            pauseWhenOffscreen
            maxWidth={960}
            quality={42}
          />
        </div>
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
        <div className="reservations-rate-row">
          <div className="min-w-0 flex-1">
            {tab === 'rates' && (
              <>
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
              </>
            )}

            {tab === 'amenities' && (
              <CottageDetailSlideshow
                slides={amenitySlides}
                ariaLabel={`${cottage.name} amenities`}
                captionPlacement="below"
              />
            )}

            {tab === 'photos' &&
              (photoSlides.length ? (
                <CottageDetailSlideshow slides={photoSlides} ariaLabel={`${cottage.name} photos`} />
              ) : (
                <p className="text-sm text-forest-500 m-0">No photos available.</p>
              ))}
          </div>

          <div className="reservations-rate-book shrink-0 flex flex-col items-end">
            <CottageRateBookPrice pricePerNight={cottage.pricePerNight} nights={nights} />
            <button
              type="button"
              className="reservations-cta mt-4 w-full sm:w-auto min-w-[9rem]"
              onClick={() => onBook(cottage.slug)}
            >
              Book now
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}