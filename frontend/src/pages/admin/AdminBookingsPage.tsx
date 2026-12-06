import { useEffect, useState } from 'react';
import { getToken } from '../../auth';
import { api } from '../../api';
import type { Booking } from '../../types';

function formatInr(n: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(
    n
  );
}

export function AdminBookingsPage() {
  const token = getToken()!;
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    api.adminBookings(token).then(setBookings).catch(console.error);
  }, [token]);

  return (
    <div>
      <h1 className="font-display text-3xl sm:text-4xl text-forest-950 mb-6 sm:mb-8">Bookings</h1>
      <div className="bg-white border border-sand-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-sand-50 text-left text-forest-600">
            <tr>
              <th className="p-3">Code</th>
              <th className="p-3">Guest</th>
              <th className="p-3">Cottage</th>
              <th className="p-3">Check-in / out</th>
              <th className="p-3">Times</th>
              <th className="p-3">Total</th>
              <th className="p-3">Status</th>
              <th className="p-3">Payment</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b._id} className="border-t border-sand-100 align-top">
                <td className="p-3 font-mono text-xs">{b.confirmationCode}</td>
                <td className="p-3">
                  {b.guestName}
                  <br />
                  <span className="text-forest-500">{b.guestEmail}</span>
                </td>
                <td className="p-3">{typeof b.cottage === 'object' ? b.cottage.name : '—'}</td>
                <td className="p-3">
                  {new Date(b.checkInDate).toLocaleDateString()}
                  <br />
                  {new Date(b.checkOutDate).toLocaleDateString()}
                </td>
                <td className="p-3 text-xs">
                  In {b.checkInTime}
                  <br />
                  Out {b.checkOutTime}
                </td>
                <td className="p-3">{formatInr(b.totalAmount)}</td>
                <td className="p-3 capitalize">{b.status}</td>
                <td className="p-3 capitalize">{b.paymentStatus}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}