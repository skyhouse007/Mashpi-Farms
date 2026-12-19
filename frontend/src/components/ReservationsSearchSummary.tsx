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
  const roomsGuestsLabel = `${roomCount} Room${roomCount > 1 ? 's' : ''}, ${guestCount} Guest${guestCount > 1 ? 's' : ''}`;
  const promoLabel = promoCode.trim() || '—';

  return (
    <div className="reservations-search-summary">
      <div className="reservations-search-summary__header">
        <span className="reservations-search-summary__header-title">Your search</span>
        <button
          type="button"
          className="reservations-search-summary__edit reservations-search-summary__edit--header"
          onClick={onModify}
        >
          Edit
        </button>
      </div>
      <div className="reservations-search-summary__inner">
        <SummaryField label="Property" value="Mashpi Farms" />
        <SummaryField label="Check in" value={checkInLabel} onEdit={onModify} />
        <SummaryField label="Check out" value={checkOutLabel} onEdit={onModify} />
        <SummaryField label="Rooms & guests" value={roomsGuestsLabel} onEdit={onModify} />
        <SummaryField label="Promo code" value={promoLabel} onEdit={onModify} />
        <button type="button" className="reservations-search-summary__modify" onClick={onModify}>
          Modify search
        </button>
      </div>
    </div>
  );
}

function SummaryField({
  label,
  value,
  onEdit,
}: {
  label: string;
  value: string;
  onEdit?: () => void;
}) {
  return (
    <div className="reservations-search-summary__field">
      <div className="reservations-search-summary__label-row">
        <span className="reservations-search-summary__label">{label}</span>
        {onEdit && (
          <button
            type="button"
            className="reservations-search-summary__edit reservations-search-summary__edit--field"
            onClick={onEdit}
          >
            Edit
          </button>
        )}
      </div>
      <span className="reservations-search-summary__value">{value}</span>
    </div>
  );
}