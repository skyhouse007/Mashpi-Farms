import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getToken } from '../../auth';
import { api } from '../../api';
import type { Booking } from '../../types';

function formatInr(n: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(
    n
  );
}

function BookingRow({
  booking: b,
  deletingId,
  confirmingId,
  onDelete,
  onConfirm,
}: {
  booking: Booking;
  deletingId: string | null;
  confirmingId: string | null;
  onDelete: (b: Booking) => void;
  onConfirm?: (b: Booking) => void;
}) {
  return (
    <tr className="border-t border-sand-100 align-top">
      <td className="p-3 font-mono text-xs">
        <Link
          to={`/admin/bookings/${b._id}`}
          className="text-forest-900 font-semibold underline hover:text-forest-700"
        >
          {b.confirmationCode}
        </Link>
      </td>
      <td className="p-3">
        {b.guestName}
        <br />
        <span className="text-forest-500">{b.guestEmail}</span>
        {b.guestPhone && (
          <>
            <br />
            <span className="text-forest-500">{b.guestPhone}</span>
          </>
        )}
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
      <td className="p-3">
        <span
          className={`capitalize text-xs font-semibold uppercase tracking-wide ${
            b.status === 'pending' ? 'text-amber-800' : 'text-forest-800'
          }`}
        >
          {b.status === 'pending' ? 'Request' : b.status}
        </span>
      </td>
      <td className="p-3 capitalize">{b.paymentStatus}</td>
      <td className="p-3 space-y-1">
        {onConfirm && b.status === 'pending' && (
          <button
            type="button"
            className="block text-xs font-semibold uppercase tracking-wide text-forest-900 hover:underline disabled:opacity-50"
            disabled={confirmingId === b._id}
            onClick={() => onConfirm(b)}
          >
            {confirmingId === b._id ? 'Confirming…' : 'Confirm'}
          </button>
        )}
        <Link
          to={`/admin/bookings/${b._id}`}
          className="block text-xs font-semibold uppercase tracking-wide text-forest-800 hover:underline"
        >
          Manage stay
        </Link>
        <button
          type="button"
          className="block text-xs font-semibold uppercase tracking-wide text-red-700 hover:underline disabled:opacity-50"
          disabled={deletingId === b._id}
          onClick={() => onDelete(b)}
        >
          {deletingId === b._id ? 'Deleting…' : 'Delete'}
        </button>
      </td>
    </tr>
  );
}

export function AdminBookingsPage() {
  const token = getToken();
  const { pathname } = useLocation();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const loadBookings = useCallback(() => {
    setError('');
    api
      .adminBookings(token)
      .then(setBookings)
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load bookings'));
  }, [token]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings, pathname]);

  const bookingRequests = useMemo(() => bookings.filter((b) => b.status === 'pending'), [bookings]);
  const otherBookings = useMemo(() => bookings.filter((b) => b.status !== 'pending'), [bookings]);

  async function deleteBooking(booking: Booking) {
    const code = booking.confirmationCode || booking._id;
    const guest = booking.guestName;
    const cottageName = typeof booking.cottage === 'object' ? booking.cottage.name : 'cottage';
    if (
      !window.confirm(
        `Delete booking ${code} for ${guest} at ${cottageName}? This cannot be undone and frees those dates on the calendar.`
      )
    ) {
      return;
    }
    setDeletingId(booking._id);
    setError('');
    try {
      await api.adminDeleteBooking(token, booking._id);
      setBookings((prev) => prev.filter((b) => b._id !== booking._id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete booking');
    } finally {
      setDeletingId(null);
    }
  }

  async function confirmRequest(booking: Booking) {
    if (!window.confirm(`Confirm ${booking.guestName}'s stay? Dates will be blocked on the live calendar.`)) {
      return;
    }
    setConfirmingId(booking._id);
    setError('');
    try {
      const updated = await api.adminUpdateBooking(token, booking._id, { status: 'confirmed' });
      setBookings((prev) => prev.map((b) => (b._id === updated._id ? updated : b)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not confirm booking');
    } finally {
      setConfirmingId(null);
    }
  }

  const tableHead = (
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
        <th className="p-3 w-32">Actions</th>
      </tr>
    </thead>
  );

  return (
    <div className="space-y-10">
      <h1 className="font-display text-3xl sm:text-4xl text-forest-950">Bookings</h1>

      {error && <p className="text-sm text-red-700">{error}</p>}

      <section>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-forest-600 mb-2">
          Booking requests
        </h2>
        <p className="text-sm text-forest-600 mb-4 max-w-2xl">
          New &quot;Book now&quot; submissions from the website appear here until you confirm them. Confirming
          blocks the dates for other guests.
        </p>
        <div className="bg-amber-50/80 border border-amber-200 overflow-x-auto">
          <table className="w-full text-sm">
            {tableHead}
            <tbody>
              {bookingRequests.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-6 text-center text-forest-500">
                    No open requests.
                  </td>
                </tr>
              ) : (
                bookingRequests.map((b) => (
                  <BookingRow
                    key={b._id}
                    booking={b}
                    deletingId={deletingId}
                    confirmingId={confirmingId}
                    onDelete={deleteBooking}
                    onConfirm={confirmRequest}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-forest-600 mb-4">
          Confirmed &amp; completed
        </h2>
        <div className="bg-white border border-sand-200 overflow-x-auto">
          <table className="w-full text-sm">
            {tableHead}
            <tbody>
              {otherBookings.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-6 text-center text-forest-500">
                    No confirmed bookings yet.
                  </td>
                </tr>
              ) : (
                otherBookings.map((b) => (
                  <BookingRow
                    key={b._id}
                    booking={b}
                    deletingId={deletingId}
                    confirmingId={confirmingId}
                    onDelete={deleteBooking}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}