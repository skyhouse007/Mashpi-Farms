import { Link, useSearchParams } from 'react-router-dom';

export function BookingCancelPage() {
  const [params] = useSearchParams();
  const code = params.get('code');

  return (
    <div className="section-pad max-w-xl mx-auto text-center">
      <h1 className="font-display text-4xl text-forest-950 mb-4">Payment cancelled</h1>
      <p className="text-forest-600 mb-8">
        Your reservation{code ? ` (${code})` : ''} is still pending until payment is completed.
      </p>
      <Link to="/cottages" className="btn-primary">
        Try again
      </Link>
    </div>
  );
}