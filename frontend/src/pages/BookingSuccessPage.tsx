import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import type { Booking } from '../types';

export function BookingSuccessPage() {
  const [params] = useSearchParams();
  const code = params.get('code');
  const [booking, setBooking] = useState<Booking | null>(null);

  useEffect(() => {
    if (code) api.getBooking(code).then(setBooking).catch(console.error);
  }, [code]);

  const cottageName =
    booking && typeof booking.cottage === 'object' ? booking.cottage.name : 'your cottage';

  return (
    <div className="section-pad max-w-2xl mx-auto text-center">
      <p className="text-gold-500 text-xs uppercase tracking-widest mb-4">Confirmed</p>
      <h1 className="heading-display text-4xl mb-6">Thank you for choosing Mashpi</h1>
      {booking && (
        <div className="bg-white border border-forest-800/10 p-8 text-left mb-8">
          <p className="text-sm text-forest-600">Confirmation</p>
          <p className="font-mono text-lg text-forest-950 mb-4">{booking.confirmationCode}</p>
          <p className="text-forest-800">
            <strong>{cottageName}</strong>
            <br />
            {new Date(booking.checkInDate).toLocaleDateString()} —{' '}
            {new Date(booking.checkOutDate).toLocaleDateString()}
            <br />
            Arrival {booking.checkInTime} · Departure {booking.checkOutTime}
          </p>
          <p className="mt-4 text-sm text-forest-600">
            A confirmation email has been sent to {booking.guestEmail}.
          </p>
        </div>
      )}
      <Link to="/" className="btn-primary">
        Return home
      </Link>
    </div>
  );
}