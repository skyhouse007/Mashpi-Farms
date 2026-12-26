import { CottageDetailBookingCard } from './CottageDetailBookingCard';

type Props = {
  className?: string;
};

export function CottageDetailBookingAside({ className = '' }: Props) {
  return (
    <div className={`cottage-detail-booking-aside${className ? ` ${className}` : ''}`}>
      <CottageDetailBookingCard />
    </div>
  );
}