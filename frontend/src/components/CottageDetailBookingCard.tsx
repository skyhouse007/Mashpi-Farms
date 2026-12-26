import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { CottageMobileDateRangeCalendar } from './CottageMobileDateRangeCalendar';
import { useCottageDetailBookingContext } from './CottageDetailBookingContext';
import { formatBookingDateRangeLong } from '../hooks/useCottageDetailBooking';

function formatUsDate(iso: string) {
  if (!iso) return '';
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
}

function nightsBetween(checkIn: string, checkOut: string) {
  if (!checkIn || !checkOut) return 0;
  const d0 = new Date(`${checkIn}T12:00:00`);
  const d1 = new Date(`${checkOut}T12:00:00`);
  return Math.max(0, Math.round((d1.getTime() - d0.getTime()) / 86400000));
}

type DateField = 'checkin' | 'checkout';

function ClearDateButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      className="cottage-detail-booking-date-popover__clear"
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      ×
    </button>
  );
}

function PriceTagIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="cottage-detail-booking-card__fees-icon shrink-0">
      <path
        fill="currentColor"
        d="M7.5 3.75a2.25 2.25 0 00-2.25 2.25v3.52c0 .53.21 1.04.59 1.41l7.07 7.07a2.25 2.25 0 003.18 0l2.34-2.34a2.25 2.25 0 000-3.18l-7.07-7.07a2 2 0 00-1.41-.59H9.75A2.25 2.25 0 007.5 9V5.25z"
      />
      <circle cx="9.75" cy="7.5" r="1.1" fill="#fff" opacity="0.92" />
    </svg>
  );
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
    compareAt,
    canReserve,
    reserve,
    formatCottagePriceInr,
  } = useCottageDetailBookingContext();

  const popoverId = useId();
  const fieldsRef = useRef<HTMLDivElement>(null);
  const [datesOpen, setDatesOpen] = useState(false);
  const [draftCheckIn, setDraftCheckIn] = useState(checkIn);
  const [draftCheckOut, setDraftCheckOut] = useState(checkOut);
  const [activeDateField, setActiveDateField] = useState<DateField>('checkin');

  const draftNights = useMemo(() => nightsBetween(draftCheckIn, draftCheckOut), [draftCheckIn, draftCheckOut]);
  const draftNightsLabel = draftNights > 0 ? draftNights : nightCount;
  const draftRangeLong = formatBookingDateRangeLong(draftCheckIn, draftCheckOut);

  const openDates = useCallback((field: DateField = 'checkin') => {
    setDraftCheckIn(checkIn);
    setDraftCheckOut(checkOut);
    setActiveDateField(field);
    setDatesOpen(true);
  }, [checkIn, checkOut]);

  const commitDraftDates = useCallback(() => {
    if (draftCheckIn && draftCheckOut && draftCheckOut > draftCheckIn) {
      setCheckIn(draftCheckIn);
      setCheckOut(draftCheckOut);
    }
  }, [draftCheckIn, draftCheckOut, setCheckIn, setCheckOut]);

  const closeDates = useCallback(() => {
    commitDraftDates();
    setDatesOpen(false);
  }, [commitDraftDates]);

  const applyDraft = useCallback((inDate: string, outDate: string) => {
    setDraftCheckIn(inDate);
    setDraftCheckOut(outDate);
    if (inDate && !outDate) setActiveDateField('checkout');
    if (inDate && outDate) setActiveDateField('checkout');
  }, []);

  useEffect(() => {
    if (!datesOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDates();
    };
    const onPointerDown = (e: PointerEvent) => {
      const root = fieldsRef.current;
      if (!root?.contains(e.target as Node)) closeDates();
    };

    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [datesOpen, closeDates]);

  return (
    <div className={`cottage-detail-booking-card${className ? ` ${className}` : ''}`}>
      <p className="cottage-detail-booking-card__price-line">
        <span className="cottage-detail-booking-card__price-main">
          {compareAt > roomTotal && (
            <span className="cottage-detail-booking-card__price-was">{formatCottagePriceInr(compareAt)}</span>
          )}
          <span className="cottage-detail-booking-card__price">{formatCottagePriceInr(roomTotal)}</span>
          <span className="cottage-detail-booking-card__price-meta">
            {' '}
            for {nightCount} night{nightCount !== 1 ? 's' : ''}
          </span>
        </span>
        <span className="cottage-detail-booking-card__fees-included">
          <PriceTagIcon />
          Prices include all fees
        </span>
      </p>

      <div ref={fieldsRef} className="cottage-detail-booking-card__fields-anchor">
        <div
          className={`cottage-detail-booking-card__fields${datesOpen ? ' cottage-detail-booking-card__fields--dates-open' : ''}`}
        >
          <div className="cottage-detail-booking-card__field-row">
            <button
              type="button"
              className="cottage-detail-booking-card__field"
              onClick={() => openDates('checkin')}
              aria-expanded={datesOpen}
              aria-controls={popoverId}
            >
              <span className="cottage-detail-booking-card__field-label">Check-in</span>
              <span className="cottage-detail-booking-card__field-value">{formatUsDate(checkIn)}</span>
            </button>
            <button
              type="button"
              className="cottage-detail-booking-card__field cottage-detail-booking-card__field--checkout"
              onClick={() => openDates('checkout')}
              aria-expanded={datesOpen}
              aria-controls={popoverId}
            >
              <span className="cottage-detail-booking-card__field-label">Checkout</span>
              <span className="cottage-detail-booking-card__field-value">{formatUsDate(checkOut)}</span>
            </button>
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

        {datesOpen ? (
          <div
            id={popoverId}
            className="cottage-detail-booking-date-popover"
            role="dialog"
            aria-label="Select check-in and checkout dates"
          >
            <div className="cottage-detail-booking-date-popover__head">
              <div className="cottage-detail-booking-date-popover__summary">
                <p className="cottage-detail-booking-date-popover__nights">
                  {draftNightsLabel} night{draftNightsLabel !== 1 ? 's' : ''}
                </p>
                <p className="cottage-detail-booking-date-popover__range">
                  {draftRangeLong || 'Select check-in and checkout'}
                </p>
              </div>
              <div className="cottage-detail-booking-date-popover__field-row">
                <button
                  type="button"
                  className={`cottage-detail-booking-date-popover__field${activeDateField === 'checkin' ? ' cottage-detail-booking-date-popover__field--active' : ''}`}
                  onClick={() => setActiveDateField('checkin')}
                >
                  <span className="cottage-detail-booking-date-popover__field-label">Check-in</span>
                  <span className="cottage-detail-booking-date-popover__field-body">
                    <span className="cottage-detail-booking-date-popover__field-value">
                      {formatUsDate(draftCheckIn) || 'Add date'}
                    </span>
                    {draftCheckIn ? (
                      <ClearDateButton
                        label="Clear check-in"
                        onClick={() => {
                          setDraftCheckIn('');
                          setDraftCheckOut('');
                          setActiveDateField('checkin');
                        }}
                      />
                    ) : null}
                  </span>
                </button>
                <button
                  type="button"
                  className={`cottage-detail-booking-date-popover__field cottage-detail-booking-date-popover__field--checkout${activeDateField === 'checkout' ? ' cottage-detail-booking-date-popover__field--active' : ''}`}
                  onClick={() => setActiveDateField('checkout')}
                >
                  <span className="cottage-detail-booking-date-popover__field-label">Checkout</span>
                  <span className="cottage-detail-booking-date-popover__field-body">
                    <span className="cottage-detail-booking-date-popover__field-value">
                      {formatUsDate(draftCheckOut) || 'Add date'}
                    </span>
                    {draftCheckOut ? (
                      <ClearDateButton
                        label="Clear checkout"
                        onClick={() => {
                          setDraftCheckOut('');
                          setActiveDateField('checkout');
                        }}
                      />
                    ) : null}
                  </span>
                </button>
              </div>
            </div>
            <CottageMobileDateRangeCalendar
              minDate={today}
              checkIn={draftCheckIn}
              checkOut={draftCheckOut}
              onChange={applyDraft}
              layout="twin"
              initialMonthCount={14}
              showLoadMore
            />
          </div>
        ) : null}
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