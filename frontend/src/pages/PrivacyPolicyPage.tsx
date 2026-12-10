import { Link } from 'react-router-dom';
import { FOOTER_PRIVACY_LINES } from '../data/footer';

export function PrivacyPolicyPage() {
  return (
    <div className="legal-page max-w-3xl mx-auto">
      <Link to="/" className="legal-page__back">
        ← Home
      </Link>
      <h1 className="legal-page__title">Privacy Policy</h1>
      <ul className="legal-page__list">
        {FOOTER_PRIVACY_LINES.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  );
}