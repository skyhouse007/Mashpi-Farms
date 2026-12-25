import { createPortal } from 'react-dom';
import { CottageDetailMobileBookingBar } from './CottageDetailMobileBookingBar';
import { CottageDetailMobileBookingSheets } from './CottageDetailMobileBookingSheets';

/** Single portal so sheet state and footer taps stay in sync (iOS + body scroll-lock). */
export function CottageDetailMobileBooking() {
  if (typeof document === 'undefined') return null;

  return createPortal(
    <div className="cottage-detail-mobile-booking-portal">
      <CottageDetailMobileBookingSheets />
      <CottageDetailMobileBookingBar />
    </div>,
    document.body,
  );
}