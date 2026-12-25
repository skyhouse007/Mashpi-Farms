import { Link } from 'react-router-dom';
import {
  cottageDisplayName,
  formatCottagePriceInr,
} from '../data/cottagesFallback';
import { formatBookingDateRangeShort } from '../hooks/useCottageDetailBooking';
import type { Cottage } from '../types';
import { SiteImage } from './SiteMedia';

type Props = {
  cottage: Cottage;
  checkIn: string;
  checkOut: string;
  guests: number;
  nights: number;
  stayTotal: number;
  compareAt?: number;
};

export function RequestToBookSummary({
  cottage,
  checkIn,
  checkOut,
  guests,
  nights,
  stayTotal,
  compareAt,
}: Props) {
  const dateLabel = formatBookingDateRangeShort(checkIn, checkOut);
  const guestLabel = guests === 1 ? '1 adult' : `${guests} adults`;
  const showWas = compareAt != null && compareAt > stayTotal;

  return (
    <aside className="request-to-book-summary" aria-labelledby="request-to-book-summary-title">
      <h2 id="request-to-book-summary-title" className="sr-only">
        Trip summary
      </h2>

      <div className="request-to-book-summary__listing">
        <div className="request-to-book-summary__thumb-wrap">
          <SiteImage
            src={cottage.heroImage ?? cottage.gallery?.[0] ?? ''}
            alt=""
            className="request-to-book-summary__thumb"
            loading="eager"
          />
        </div>
        <p className="request-to-book-summary__listing-title">{cottageDisplayName(cottage)}</p>
        {cottage.tagline ? <p className="request-to-book-summary__listing-tagline">{cottage.tagline}</p> : null}
      </div>

      <p className="request-to-book-summary__policy">
        <strong>Free cancellation</strong> Cancel within 24 hours for a full refund.{' '}
        <Link to="/cancellation-refund" className="request-to-book-summary__link">
          Full policy
        </Link>
      </p>

      <hr className="request-to-book-summary__rule" />

      <div className="request-to-book-summary__row">
        <div>
          <p className="request-to-book-summary__row-label">Dates</p>
          <p className="request-to-book-summary__row-value">{dateLabel}</p>
        </div>
        <Link to={`/cottages/${cottage.slug}`} className="request-to-book-summary__change">
          Change
        </Link>
      </div>

      <div className="request-to-book-summary__row">
        <div>
          <p className="request-to-book-summary__row-label">Guests</p>
          <p className="request-to-book-summary__row-value">{guestLabel}</p>
        </div>
        <Link to={`/cottages/${cottage.slug}`} className="request-to-book-summary__change">
          Change
        </Link>
      </div>

      <hr className="request-to-book-summary__rule" />

      <div className="request-to-book-summary__price-block">
        <h3 className="request-to-book-summary__price-heading">Price details</h3>
        <div className="request-to-book-summary__price-row">
          <span>
            {nights} night{nights !== 1 ? 's' : ''} × {formatCottagePriceInr(cottage.pricePerNight)}
          </span>
          <span className="request-to-book-summary__price-amount">
            {showWas ? (
              <span className="request-to-book-summary__price-was">{formatCottagePriceInr(compareAt)}</span>
            ) : null}
            <span className="tabular-nums">{formatCottagePriceInr(stayTotal)}</span>
          </span>
        </div>
        <div className="request-to-book-summary__price-row request-to-book-summary__price-row--tax">
          <span>Taxes</span>
          <span className="tabular-nums">Included</span>
        </div>
        <Link to={`/cottages/${cottage.slug}`} className="request-to-book-summary__price-breakdown">
          Price breakdown
        </Link>
      </div>

      <hr className="request-to-book-summary__rule" />

      <div className="request-to-book-summary__total-row">
        <span className="request-to-book-summary__total-label">Total (INR)</span>
        <span className="request-to-book-summary__total-value tabular-nums">{formatCottagePriceInr(stayTotal)}</span>
      </div>
    </aside>
  );
}