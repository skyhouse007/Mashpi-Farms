import { useEffect, useState } from 'react';
import { getToken } from '../../auth';
import { api } from '../../api';
import type { AdminStats, Booking } from '../../types';

function formatInr(n: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(
    n
  );
}

export function AdminDashboardPage() {
  const token = getToken()!;
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [recent, setRecent] = useState<Booking[]>([]);

  useEffect(() => {
    api.adminStats(token).then(setStats).catch(console.error);
    api.adminBookings(token).then((b) => setRecent(b.slice(0, 5))).catch(console.error);
  }, [token]);

  return (
    <div>
      <h1 className="font-display text-3xl sm:text-4xl text-forest-950 mb-6 sm:mb-10">Dashboard</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {[
          { label: 'Total bookings', value: stats?.bookingsTotal ?? '—' },
          { label: 'Revenue (paid)', value: stats ? formatInr(stats.revenue) : '—' },
          { label: 'Pending', value: stats?.pendingBookings ?? '—' },
          { label: 'Active cottages', value: stats?.activeCottages ?? '—' },
        ].map((card) => (
          <div key={card.label} className="bg-white border border-sand-200 p-6">
            <p className="text-xs uppercase tracking-widest text-forest-500">{card.label}</p>
            <p className="font-display text-3xl text-forest-950 mt-2">{card.value}</p>
          </div>
        ))}
      </div>
      <h2 className="text-sm uppercase tracking-widest text-forest-600 mb-4">Recent bookings</h2>
      <div className="bg-white border border-sand-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-sand-50 text-left text-forest-600">
            <tr>
              <th className="p-3">Guest</th>
              <th className="p-3">Cottage</th>
              <th className="p-3">Dates</th>
              <th className="p-3">Status</th>
              <th className="p-3">Payment</th>
            </tr>
          </thead>
          <tbody>
            {recent.map((b) => (
              <tr key={b._id} className="border-t border-sand-100">
                <td className="p-3">{b.guestName}</td>
                <td className="p-3">{typeof b.cottage === 'object' ? b.cottage.name : '—'}</td>
                <td className="p-3">
                  {new Date(b.checkInDate).toLocaleDateString()} –{' '}
                  {new Date(b.checkOutDate).toLocaleDateString()}
                </td>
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