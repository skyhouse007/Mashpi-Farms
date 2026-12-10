import { cottageDisplayName } from '../data/cottagesFallback';
import type { Cottage } from '../types';

const RATE_LABEL = 'Cottage stay with farm breakfast & estate access';

function formatInrDetailed(n: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

type Props = {
  cottage: Cottage;
  dateRangeLabel: string;
  nights: number;
  roomCount: number;
  adultCount: number;
};

export function ReservationsBookingSummary({
  cottage,
  dateRangeLabel,
  nights,
  roomCount,
  adultCount,
}: Props) {
  const subtotal = nights * cottage.pricePerNight;
  const taxesAndFees = Math.round(subtotal * 0.18 * 100) / 100;
  const grandTotal = subtotal + taxesAndFees;
  const nightLabel = nights === 1 ? 'Night' : 'Nights';
  const roomLabel = roomCount === 1 ? 'Room' : 'Rooms';
  const adultLabel = adultCount === 1 ? 'Adult' : 'Adults';

  return (
    <aside className="reservations-booking-summary" aria-labelledby="booking-summary-heading">
      <h2 id="booking-summary-heading" className="reservations-booking-summary__title">
        Your Booking Details
      </h2>

      <div className="reservations-booking-summary__header">
        <span className="font-semibold text-[#2d2d2d]">Mashpi Farms</span>
        <span className="font-semibold tabular-nums text-[#2d2d2d]">{formatInrDetailed(grandTotal)}</span>
      </div>
      <p className="reservations-booking-summary__meta">{dateRangeLabel}</p>
      <p className="reservations-booking-summary__meta">
        {nights} {nightLabel} · {roomCount} {roomLabel}, {adultCount} {adultLabel}
      </p>

      <CardDivider />

      <div className="reservations-booking-summary__room">
        <div className="reservations-booking-summary__room-line">
          <span className="min-w-0 pr-2">Room — {cottageDisplayName(cottage)}</span>
          <span className="shrink-0 tabular-nums">{formatInrDetailed(subtotal)}</span>
        </div>
        <p className="reservations-booking-summary__meta mt-1">
          {adultCount} {adultLabel}
        </p>
        <details className="reservations-booking-summary__rate-details mt-2">
          <summary>{RATE_LABEL}</summary>
        </details>
      </div>

      <CardDivider />

      <dl className="reservations-booking-summary__totals">
        <div className="reservations-booking-summary__total-row">
          <dt>Sub Total</dt>
          <dd>{formatInrDetailed(subtotal)}</dd>
        </div>
        <div className="reservations-booking-summary__total-row">
          <dt>Taxes and Fees</dt>
          <dd>{formatInrDetailed(taxesAndFees)}</dd>
        </div>
        <div className="reservations-booking-summary__total-row reservations-booking-summary__total-row--grand">
          <dt>Grand Total</dt>
          <dd>
            <span className="text-xs font-normal text-[#666] mr-1">INR</span>
            {formatInrDetailed(grandTotal)}
          </dd>
        </div>
      </dl>

      <CardDivider />

      <dl className="reservations-booking-summary__totals">
        <div className="reservations-booking-summary__total-row">
          <dt className="text-[#3d7a4a] font-medium">Pay Now</dt>
          <dd className="text-[#3d7a4a] font-semibold tabular-nums">{formatInrDetailed(grandTotal)}</dd>
        </div>
        <div className="reservations-booking-summary__total-row">
          <dt>Balance (Pay Later)</dt>
          <dd>
            <span className="text-xs text-[#666] mr-1">INR</span>
            {formatInrDetailed(0)}
          </dd>
        </div>
      </dl>
    </aside>
  );
}

function CardDivider() {
  return <hr className="reservations-booking-summary__divider" />;
}