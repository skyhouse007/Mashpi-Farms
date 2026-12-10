import { Link } from 'react-router-dom';
import { RESERVATION_CANCELLATION_POLICY_LINES } from '../data/reservations';

export function CancellationRefundPage() {
  return (
    <div className="legal-page max-w-3xl mx-auto">
      <Link to="/" className="legal-page__back">
        ← Home
      </Link>
      <h1 className="legal-page__title">Cancellation &amp; Refund Policy</h1>
      <ul className="legal-page__list">
        {RESERVATION_CANCELLATION_POLICY_LINES.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  );
}