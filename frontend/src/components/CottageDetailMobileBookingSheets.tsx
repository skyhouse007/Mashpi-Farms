import type { ComponentProps, MouseEvent, ReactNode } from 'react';
import { useCottageDetailBookingContext } from './CottageDetailBookingContext';
import { formatBookingDateRangeLong, formatBookingDateRangeShort } from '../hooks/useCottageDetailBooking';
import { CottageMobileDateRangeCalendar } from './CottageMobileDateRangeCalendar';

function CloseIcon() {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden className="h-4 w-4">
      <path d="M8 8l16 16M24 8L8 24" strokeLinecap="round" />
    </svg>
  );
}

function BackIcon() {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden className="h-4 w-4">
      <path d="M20 6L10 16l10 10" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CottageDetailMobileBookingSheets() {
  const {
    mobileSheet,
    mobileDatesSubview,
    closeMobileSheet,
    showMobileDateCalendar,
    showMobileDatesOverview,
    checkIn,
    checkOut,
    draftCheckIn,
    draftCheckOut,
    setDraftCheckIn,
    setDraftCheckOut,
    nightCount,
    draftNights,
    draftNightCount,
    roomTotal,
    draftRoomTotal,
    draftGstTotal,
    displayTotalWithGst,
    cottage,
    reserve,
    today,
    clearDraftDates,
    formatCottagePriceInr,
  } = useCottageDetailBookingContext();

  if (mobileSheet === null) return null;

  const committedRange = formatBookingDateRangeShort(checkIn, checkOut);
  const draftRangeShort = formatBookingDateRangeShort(draftCheckIn, draftCheckOut);
  const draftRangeLong = formatBookingDateRangeLong(draftCheckIn, draftCheckOut);
  const draftNightsLabel = draftNights > 0 ? draftNights : 0;
  const overviewNights = draftNightCount > 0 ? draftNightCount : 1;

  const openCalendarFromPrice = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    showMobileDateCalendar();
  };

  const openCalendarFromOverview = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    showMobileDateCalendar();
  };

  return (
    <>
      <button
        type="button"
        className="cottage-mobile-booking-sheet__backdrop"
        aria-label="Close"
        onClick={closeMobileSheet}
      />
      {mobileSheet === 'price' ? (
        <SheetPanel
          key="price"
          className="cottage-mobile-booking-sheet cottage-mobile-booking-sheet--price"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cottage-mobile-price-title"
        >
          <div className="cottage-mobile-booking-sheet__header">
            <button type="button" className="cottage-mobile-booking-sheet__close" onClick={closeMobileSheet} aria-label="Close">
              <CloseIcon />
            </button>
            <h2 id="cottage-mobile-price-title" className="cottage-mobile-booking-sheet__title">
              Price details
            </h2>
          </div>
          <div className="cottage-mobile-booking-sheet__body">
            <SplitRow
              left={
                <span>
                  {nightCount} night{nightCount !== 1 ? 's' : ''} × {formatCottagePriceInr(cottage.pricePerNight)}
                </span>
              }
              right={<span className="tabular-nums">{formatCottagePriceInr(roomTotal)}</span>}
            />
            <hr className="cottage-mobile-booking-sheet__divider" />
            <div className="cottage-mobile-booking-sheet__dates-block">
              <div>
                <p className="cottage-mobile-booking-sheet__dates-label">Dates</p>
                <p className="cottage-mobile-booking-sheet__dates-value">{committedRange}</p>
                <p className="cottage-mobile-booking-sheet__dates-note">Cancellation fees apply by how far ahead you cancel.</p>
              </div>
              <button type="button" className="cottage-mobile-booking-sheet__change" onClick={openCalendarFromPrice}>
                Change
              </button>
            </div>
            <button type="button" className="cottage-mobile-booking-sheet__reserve" onClick={reserve}>
              Reserve
            </button>
          </div>
        </SheetPanel>
      ) : null}
      {mobileSheet === 'dates' && mobileDatesSubview === 'overview' ? (
        <SheetPanel
          key="dates-overview"
          id="cottage-mobile-dates-sheet"
          className="cottage-mobile-booking-sheet cottage-mobile-booking-sheet--price cottage-mobile-booking-sheet--dates-overview"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cottage-mobile-dates-overview-title"
        >
          <div className="cottage-mobile-booking-sheet__header">
            <button type="button" className="cottage-mobile-booking-sheet__close" onClick={closeMobileSheet} aria-label="Close">
              <CloseIcon />
            </button>
            <h2 id="cottage-mobile-dates-overview-title" className="cottage-mobile-booking-sheet__title">
              Dates and fare
            </h2>
          </div>
          <div className="cottage-mobile-booking-sheet__body">
            <SplitRow
              left={
                <span>
                  {overviewNights} night{overviewNights !== 1 ? 's' : ''} × {formatCottagePriceInr(cottage.pricePerNight)}
                </span>
              }
              right={<span className="tabular-nums">{formatCottagePriceInr(draftRoomTotal)}</span>}
            />
            {draftGstTotal > 0 ? (
              <SplitRow
                left={<span>Taxes and fees</span>}
                right={<span className="tabular-nums">{formatCottagePriceInr(draftGstTotal)}</span>}
              />
            ) : null}
            <SplitRow
              left={<span className="font-semibold text-forest-950">Total</span>}
              right={<span className="tabular-nums font-semibold text-forest-950">{formatCottagePriceInr(displayTotalWithGst)}</span>}
            />
            <hr className="cottage-mobile-booking-sheet__divider" />
            <div className="cottage-mobile-booking-sheet__dates-block">
              <div>
                <p className="cottage-mobile-booking-sheet__dates-label">Dates</p>
                <p className="cottage-mobile-booking-sheet__dates-value">
                  {draftRangeShort || committedRange || 'Select dates'}
                </p>
                {draftRangeLong ? (
                  <p className="cottage-mobile-booking-sheet__dates-note">{draftRangeLong}</p>
                ) : (
                  <p className="cottage-mobile-booking-sheet__dates-note">Tap Change to pick check-in and checkout.</p>
                )}
              </div>
              <button type="button" className="cottage-mobile-booking-sheet__change" onClick={openCalendarFromOverview}>
                Change
              </button>
            </div>
          </div>
        </SheetPanel>
      ) : null}
      {mobileSheet === 'dates' && mobileDatesSubview === 'calendar' ? (
        <SheetPanel
          key="dates-calendar"
          id="cottage-mobile-dates-sheet"
          className="cottage-mobile-booking-sheet cottage-mobile-booking-sheet--dates"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cottage-mobile-dates-title"
        >
          <div className="cottage-mobile-booking-sheet__dates-head">
            <div className="cottage-mobile-booking-sheet__dates-toolbar">
              <button
                type="button"
                className="cottage-mobile-booking-sheet__back"
                onClick={showMobileDatesOverview}
                aria-label="Back to dates and fare"
              >
                <BackIcon />
              </button>
              <button
                type="button"
                className="cottage-mobile-booking-sheet__clear-dates"
                onClick={clearDraftDates}
                disabled={!draftCheckIn && !draftCheckOut}
              >
                Clear dates
              </button>
            </div>
            <p id="cottage-mobile-dates-title" className="cottage-mobile-booking-sheet__dates-nights">
              {draftNightsLabel > 0
                ? `${draftNightsLabel} night${draftNightsLabel !== 1 ? 's' : ''}`
                : 'When will you be staying?'}
            </p>
            {draftRangeLong ? (
              <p className="cottage-mobile-booking-sheet__dates-range">{draftRangeLong}</p>
            ) : draftRangeShort ? (
              <p className="cottage-mobile-booking-sheet__dates-range">{draftRangeShort}</p>
            ) : (
              <p className="cottage-mobile-booking-sheet__dates-range cottage-mobile-booking-sheet__dates-range--placeholder">
                Select check-in and checkout
              </p>
            )}
            <div className="cottage-mobile-date-calendar__weekdays cottage-mobile-date-calendar__weekdays--sticky" aria-hidden>
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <span key={`${d}-${i}`} className="cottage-mobile-date-calendar__weekday">
                  {d}
                </span>
              ))}
            </div>
          </div>
          <CottageMobileDateRangeCalendar
            minDate={today}
            checkIn={draftCheckIn}
            checkOut={draftCheckOut}
            onChange={(inDate, outDate) => {
              setDraftCheckIn(inDate);
              setDraftCheckOut(outDate);
            }}
          />
        </SheetPanel>
      ) : null}
    </>
  );
}

function SheetPanel({ className, children, ...rest }: ComponentProps<'div'>) {
  return (
    <div className={className} {...rest}>
      {children}
    </div>
  );
}

function SplitRow({ left, right }: { left: ReactNode; right: ReactNode }) {
  return (
    <div className="cottage-mobile-booking-sheet__row cottage-mobile-booking-sheet__row--split">
      {left}
      {right}
    </div>
  );
}