type Props = {
  checkInLabel: string;
  checkOutLabel: string;
  roomCount: number;
  guestCount: number;
  promoCode: string;
  onModify: () => void;
};

export function ReservationsSearchSummary({
  checkInLabel,
  checkOutLabel,
  roomCount,
  guestCount,
  promoCode,
  onModify,
}: Props) {
  return (
    <div className="reservations-search-summary">
      <div className="reservations-search-summary__inner">
        <SummaryField label="Property" value="Mashpi Farms" />
        <SummaryField label="Check in" value={checkInLabel} />
        <SummaryField label="Check out" value={checkOutLabel} />
        <SummaryField
          label="Rooms & guests"
          value={`${roomCount} Room${roomCount > 1 ? 's' : ''}, ${guestCount} Guest${guestCount > 1 ? 's' : ''}`}
        />
        <SummaryField label="Promo code" value={promoCode.trim() || '—'} />
        <button type="button" className="reservations-search-summary__modify" onClick={onModify}>
          Modify search
        </button>
      </div>
    </div>
  );
}

function SummaryField({ label, value }: { label: string; value: string }) {
  return (
    <div className="reservations-search-summary__field">
      <span className="reservations-search-summary__label">{label}</span>
      <span className="reservations-search-summary__value">{value}</span>
    </div>
  );
}
