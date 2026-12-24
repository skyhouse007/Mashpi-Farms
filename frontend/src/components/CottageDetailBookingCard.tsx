import { useCottageDetailBookingContext } from './CottageDetailBookingContext';

function formatUsDate(iso: string) {
  if (!iso) return '';
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
}

type Props = {
  className?: string;
};

export function CottageDetailBookingCard({ className = '' }: Props) {
  const {
    cottage,
    today,
    checkIn,
    setCheckIn,
    checkOut,
    setCheckOut,
    guests,
    setGuests,
    nightCount,
    roomTotal,
    gstTotal,
    compareAt,
    canReserve,
    reserve,
    formatCottagePriceInr,
  } = useCottageDetailBookingContext();

  return (
    <div className={`cottage-detail-booking-card${className ? ` ${className}` : ''}`}>
      <p className="cottage-detail-booking-card__price-line">
        {compareAt > roomTotal && (
          <span className="cottage-detail-booking-card__price-was">{formatCottagePriceInr(compareAt)}</span>
        )}
        <span className="cottage-detail-booking-card__price">{formatCottagePriceInr(roomTotal)}</span>
        <span className="cottage-detail-booking-card__price-meta">
          {' '}
          for {nightCount} night{nightCount !== 1 ? 's' : ''} · + {formatCottagePriceInr(gstTotal)} GST
        </span>
      </p>

      <div className="cottage-detail-booking-card__fields">
        <div className="cottage-detail-booking-card__field-row">
          <label className="cottage-detail-booking-card__field">
            <span className="cottage-detail-booking-card__field-label">Check-in</span>
            <input
              type="date"
              min={today}
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="cottage-detail-booking-card__input"
            />
            <span className="cottage-detail-booking-card__field-value">{formatUsDate(checkIn)}</span>
          </label>
          <label className="cottage-detail-booking-card__field cottage-detail-booking-card__field--checkout">
            <span className="cottage-detail-booking-card__field-label">Checkout</span>
            <input
              type="date"
              min={checkIn || today}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="cottage-detail-booking-card__input"
            />
            <span className="cottage-detail-booking-card__field-value">{formatUsDate(checkOut)}</span>
          </label>
        </div>
        <label className="cottage-detail-booking-card__guests">
          <span className="cottage-detail-booking-card__field-label">Guests</span>
          <select
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="cottage-detail-booking-card__guest-select"
          >
            {Array.from({ length: cottage.maxGuests }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n} guest{n > 1 ? 's' : ''}
              </option>
            ))}
          </select>
        </label>
      </div>

      <button
        type="button"
        className="cottage-detail-booking-card__reserve cottage-detail-booking-card__reserve--desktop-only"
        disabled={!canReserve}
        onClick={reserve}
      >
        Reserve
      </button>
      <p className="cottage-detail-booking-card__charge-note">You won&apos;t be charged yet</p>
    </div>
  );
}