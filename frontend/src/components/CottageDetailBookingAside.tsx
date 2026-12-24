import { CottageDetailBookingCard } from './CottageDetailBookingCard';

type Props = {
  className?: string;
};

function PriceTagIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="cottage-detail-booking-fees-pill__icon shrink-0">
      <path
        fill="currentColor"
        d="M7.5 3.75a2.25 2.25 0 00-2.25 2.25v3.52c0 .53.21 1.04.59 1.41l7.07 7.07a2.25 2.25 0 003.18 0l2.34-2.34a2.25 2.25 0 000-3.18l-7.07-7.07a2 2 0 00-1.41-.59H9.75A2.25 2.25 0 007.5 9V5.25z"
      />
      <circle cx="9.75" cy="7.5" r="1.1" fill="#fff" opacity="0.92" />
    </svg>
  );
}

export function CottageDetailBookingAside({ className = '' }: Props) {
  return (
    <div className={`cottage-detail-booking-aside${className ? ` ${className}` : ''}`}>
      <p className="cottage-detail-booking-fees-pill" role="note">
        <PriceTagIcon />
        Prices include all fees
      </p>
      <CottageDetailBookingCard />
    </div>
  );
}