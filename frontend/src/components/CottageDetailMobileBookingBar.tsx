import type { MouseEvent, PointerEvent } from 'react';
import { useCottageDetailBookingContext } from './CottageDetailBookingContext';

function MobileBookingBarContent() {
  const {
    mobileSheet,
    displayNightCount,
    displayTotalWithGst,
    dateRangeLabel,
    draftDateRangeLabel,
    canReserve,
    canSaveDraftDates,
    reserve,
    openMobilePriceSheet,
    openMobileDateSheet,
    commitDraftDates,
    formatCottagePriceInr,
  } = useCottageDetailBookingContext();

  const showingDates = mobileSheet === 'dates';
  const rangeLabel = showingDates ? draftDateRangeLabel : dateRangeLabel;
  const primaryAction = showingDates ? commitDraftDates : reserve;
  const primaryDisabled = showingDates ? !canSaveDraftDates : !canReserve;
  const primaryLabel = showingDates ? 'Save' : 'Reserve';

  const onPriceClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    openMobilePriceSheet();
  };

  const onDatesClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    openMobileDateSheet('overview');
  };

  const onDatesPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.stopPropagation();
    openMobileDateSheet('overview');
  };

  return (
    <div
      className={`cottage-detail-mobile-booking-bar${mobileSheet ? ' cottage-detail-mobile-booking-bar--sheet-open' : ''}`}
      role="region"
      aria-label="Reserve this cottage"
    >
      <div className="cottage-detail-mobile-booking-bar__summary">
        <button type="button" className="cottage-detail-mobile-booking-bar__price-hit" onClick={onPriceClick}>
          <span className="cottage-detail-mobile-booking-bar__price">{formatCottagePriceInr(displayTotalWithGst)}</span>
        </button>
        <div className="cottage-detail-mobile-booking-bar__meta">
          for {displayNightCount} night{displayNightCount !== 1 ? 's' : ''}
          {rangeLabel ? (
            <>
              {' · '}
              <button
                type="button"
                className="cottage-detail-mobile-booking-bar__dates-hit"
                onClick={onDatesClick}
                onPointerDown={onDatesPointerDown}
                aria-expanded={showingDates}
                aria-controls="cottage-mobile-dates-sheet"
                aria-haspopup="dialog"
              >
                {rangeLabel}
              </button>
            </>
          ) : null}
        </div>
      </div>
      <button
        type="button"
        className={`cottage-detail-mobile-booking-bar__reserve${showingDates ? ' cottage-detail-mobile-booking-bar__reserve--save' : ''}`}
        disabled={primaryDisabled}
        onClick={primaryAction}
      >
        {primaryLabel}
      </button>
    </div>
  );
}

export function CottageDetailMobileBookingBar() {
  return <MobileBookingBarContent />;
}