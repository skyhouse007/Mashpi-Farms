import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useUser } from '@clerk/react';
import { api } from '../api';
import type { Booking } from '../types';
import { isClerkEnabled } from '../config/clerk';
import { getGuestToken, getGuestUser } from '../guestAuth';
import { getMyBookingRefs } from '../lib/myBookingRefs';
import { useLegacyGuestSignedIn } from '../hooks/useGuestSignedIn';

function formatInr(n: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(
    n
  );
}

function statusLabel(status: string) {
  if (status === 'pending') return 'Request received — we will call you soon';
  if (status === 'confirmed') return 'Confirmed';
  if (status === 'completed') return 'Completed';
  if (status === 'cancelled') return 'Cancelled';
  return status;
}

function mergeBookings(lists: Booking[][]) {
  const map = new Map<string, Booking>();
  for (const list of lists) {
    for (const b of list) {
      if (b?._id) map.set(b._id, b);
    }
  }
  return [...map.values()].sort(
    (a, b) => new Date(b.createdAt ?? b.checkInDate).getTime() - new Date(a.createdAt ?? a.checkInDate).getTime()
  );
}

export function GuestAccountPage() {
  if (isClerkEnabled()) {
    return <GuestAccountPageClerk />;
  }
  const legacyProfile = getGuestUser();
  const displayName = legacyProfile?.name || legacyProfile?.email || 'Guest';
  return <GuestAccountPageInner displayName={displayName} sessionKey={legacyProfile?.email || 'legacy'} />;
}

function GuestAccountPageClerk() {
  const { user } = useUser();
  const displayName =
    user?.fullName?.trim() || user?.primaryEmailAddress?.emailAddress || 'Guest';
  return <GuestAccountPageInner displayName={displayName} sessionKey={user?.id || 'clerk'} />;
}

function GuestAccountPageInner({
  displayName,
  sessionKey,
}: {
  displayName: string;
  sessionKey: string;
}) {
  const legacySignedIn = useLegacyGuestSignedIn();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const collected: Booking[][] = [];

    const refs = getMyBookingRefs();
    if (refs.length) {
      const fromRefs = await Promise.all(
        refs.map((code) => api.getBooking(code).catch(() => null))
      );
      collected.push(fromRefs.filter((b): b is Booking => Boolean(b)));
    }

    const token = getGuestToken();
    if (token) {
      try {
        const mine = await api.myBookings(token);
        collected.push(mine);
      } catch (e) {
        if (!refs.length) {
          setError(e instanceof Error ? e.message : 'Could not load bookings');
        }
      }
    }

    setBookings(mergeBookings(collected));
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load, legacySignedIn, sessionKey]);

  return (
    <div className="section-pad max-w-3xl mx-auto">
      <p className="text-xs uppercase tracking-widest text-gold-500 mb-2">My account</p>
      <h1 className="font-display text-4xl text-forest-950 mb-2">Your stays</h1>
      <p className="text-sm text-forest-600 mb-8">
        Signed in as <span className="font-medium text-forest-900">{displayName}</span>. Booking
        requests and confirmed stays appear below.
      </p>

      {error && <p className="text-sm text-red-700 mb-4">{error}</p>}

      {loading ? (
        <p className="text-sm text-forest-600">Loading your bookings…</p>
      ) : bookings.length === 0 ? (
        <div className="bg-white border border-sand-200 p-6">
          <p className="text-sm text-forest-700 mb-4">No bookings yet.</p>
          <Link to="/reservations" className="reservations-cta reservations-cta--book inline-block">
            Book a stay
          </Link>
        </div>
      ) : (
        <ul className="space-y-4 list-none m-0 p-0">
          {bookings.map((b) => {
            const cottageName = typeof b.cottage === 'object' ? b.cottage.name : 'Cottage';
            return (
              <li key={b._id} className="bg-white border border-sand-200 p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs text-forest-500">{b.confirmationCode}</p>
                    <h2 className="font-display text-xl text-forest-950 mt-1">{cottageName}</h2>
                    <p className="text-sm text-forest-600 mt-1">
                      {new Date(b.checkInDate).toLocaleDateString()} →{' '}
                      {new Date(b.checkOutDate).toLocaleDateString()} · {b.guests} guest
                      {b.guests === 1 ? '' : 's'}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-forest-900">{formatInr(b.totalAmount)}</p>
                </div>
                <p
                  className={`text-sm mt-3 ${
                    b.status === 'pending' ? 'text-amber-900 bg-amber-50 border border-amber-200 px-3 py-2' : 'text-forest-700'
                  }`}
                >
                  {statusLabel(b.status)}
                </p>
                {b.status === 'pending' && (
                  <p className="text-sm text-forest-600 mt-2">
                    You&apos;ll get an official call right back from the Mashpi team to confirm your
                    stay.
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <p className="text-sm text-forest-600 mt-8">
        <Link to="/reservations" className="text-forest-900 underline">
          Make another reservation
        </Link>
      </p>
    </div>
  );
}