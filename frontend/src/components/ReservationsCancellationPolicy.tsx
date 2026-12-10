import { useState } from 'react';
import { RESERVATION_CANCELLATION_POLICY_LINES } from '../data/reservations';

function InfoIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path fill="currentColor" d="M11 10.5h2V17h-2v-6.5zM11 7h2v2h-2V7z" />
    </svg>
  );
}

export function ReservationsCancellationPolicy() {
  const [open, setOpen] = useState(false);

  return (
    <div className="reservations-cancellation">
      <button
        type="button"
        className="reservations-cancellation__trigger"
        aria-expanded={open}
        aria-controls="reservations-cancellation-policy"
        onClick={() => setOpen((v) => !v)}
      >
        View Cancellation Fee
        <InfoIcon />
      </button>
      {open && (
        <div id="reservations-cancellation-policy" className="reservations-cancellation__panel" role="region" aria-label="Cancellation policy">
          <p className="reservations-cancellation__title">Cancellation policy</p>
          <ul className="reservations-cancellation__list">
            {RESERVATION_CANCELLATION_POLICY_LINES.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}