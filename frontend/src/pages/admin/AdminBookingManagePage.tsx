import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getToken } from '../../auth';
import { api } from '../../api';
import type { Booking, BookingStayChecklist } from '../../types';

function formatInr(n: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(
    n
  );
}

function formatWhen(iso?: string) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString();
}

const CHECK_IN_ITEMS: { key: keyof BookingStayChecklist; label: string }[] = [
  { key: 'towels', label: 'Towels provided' },
  { key: 'roomClean', label: 'Room clean' },
  { key: 'bathroomClean', label: 'Bathroom clean' },
  { key: 'freebiesGiven', label: 'Freebies given' },
];

const CHECK_OUT_ITEMS: { key: keyof BookingStayChecklist; label: string }[] = [
  { key: 'belongingsCleared', label: 'Guest belongings cleared' },
  { key: 'cottageInspected', label: 'Cottage inspection done' },
  { key: 'keysReturned', label: 'Keys / access returned' },
  { key: 'extrasSettled', label: 'Extras & orders reviewed' },
];

export function AdminBookingManagePage() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const token = getToken();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [orderDesc, setOrderDesc] = useState('');
  const [orderAmount, setOrderAmount] = useState('');
  const [orderQty, setOrderQty] = useState(1);

  const load = useCallback(() => {
    if (!bookingId) return;
    setLoading(true);
    setError('');
    api
      .adminGetBooking(token, bookingId)
      .then(setBooking)
      .catch((e) => setError(e instanceof Error ? e.message : 'Could not load booking'))
      .finally(() => setLoading(false));
  }, [token, bookingId]);

  useEffect(() => {
    load();
  }, [load]);

  const stay = booking?.stay;
  const checkIn = stay?.checkInChecklist ?? {};
  const checkOut = stay?.checkOutChecklist ?? {};
  const orders = stay?.orders ?? [];

  const ordersPreviewTotal = useMemo(
    () => orders.reduce((s, o) => s + o.amount * (o.quantity || 1), 0),
    [orders]
  );

  async function patchStay(
    body: Parameters<typeof api.adminUpdateBookingStay>[2],
    successMsg?: string
  ) {
    if (!bookingId) return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const updated = await api.adminUpdateBookingStay(token, bookingId, body);
      setBooking(updated);
      if (successMsg) setMessage(successMsg);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Update failed');
    } finally {
      setBusy(false);
    }
  }

  function toggleCheckIn(key: keyof BookingStayChecklist, checked: boolean) {
    void patchStay({ checkInChecklist: { [key]: checked } });
  }

  function toggleCheckOut(key: keyof BookingStayChecklist, checked: boolean) {
    void patchStay({ checkOutChecklist: { [key]: checked } });
  }

  async function recordCheckIn() {
    await patchStay({ action: 'check_in' }, 'Guest checked in.');
  }

  async function addOrder(e: React.FormEvent) {
    e.preventDefault();
    const amount = Number(orderAmount);
    if (!orderDesc.trim()) {
      setError('Enter what was ordered.');
      return;
    }
    if (!Number.isFinite(amount) || amount < 0) {
      setError('Enter a valid amount.');
      return;
    }
    await patchStay(
      {
        action: 'add_order',
        order: { description: orderDesc.trim(), amount, quantity: orderQty },
      },
      'Order added.'
    );
    setOrderDesc('');
    setOrderAmount('');
    setOrderQty(1);
  }

  async function removeOrder(index: number) {
    if (!window.confirm('Remove this order line?')) return;
    await patchStay({ action: 'remove_order', orderIndex: index }, 'Order removed.');
  }

  async function generateBill() {
    await patchStay({ action: 'generate_bill' }, 'Bill generated.');
  }

  async function completeCheckOut() {
    if (!window.confirm('Complete check-out and mark booking as completed?')) return;
    await patchStay({ action: 'check_out' }, 'Check-out complete.');
  }

  function printBill() {
    window.print();
  }

  if (loading) {
    return <p className="text-sm text-forest-600">Loading booking…</p>;
  }

  if (!booking) {
    return (
      <div>
        <p className="text-sm text-red-700">{error || 'Booking not found.'}</p>
        <Link to="/admin/bookings" className="text-sm underline text-forest-800 mt-4 inline-block">
          Back to bookings
        </Link>
      </div>
    );
  }

  const cottageName = typeof booking.cottage === 'object' ? booking.cottage.name : 'Cottage';
  const bill = stay?.bill;

  return (
    <div className="admin-booking-manage space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link to="/admin/bookings" className="text-sm text-forest-600 hover:text-forest-900">
            ← Bookings
          </Link>
          <h1 className="font-display text-3xl text-forest-950 mt-2">
            {booking.confirmationCode || 'Stay'}
          </h1>
          <p className="text-sm text-forest-600 mt-1">
            {booking.guestName} · {cottageName} · {booking.guests} guests
          </p>
          <p className="text-sm text-forest-600">
            {new Date(booking.checkInDate).toLocaleDateString()} →{' '}
            {new Date(booking.checkOutDate).toLocaleDateString()} (in {booking.checkInTime}, out{' '}
            {booking.checkOutTime})
          </p>
        </div>
        <div className="text-right text-sm">
          <p className="capitalize">
            Status: <span className="font-medium">{booking.status}</span>
          </p>
          <p className="capitalize">
            Payment: <span className="font-medium">{booking.paymentStatus}</span>
          </p>
          <p>
            Room: <span className="font-medium">{formatInr(booking.totalAmount)}</span>
          </p>
        </div>
      </div>

      {message && <p className="text-sm text-forest-700">{message}</p>}
      {error && <p className="text-sm text-red-700">{error}</p>}

      <section className="bg-white border border-sand-200 p-6 space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-forest-600">Check-in</h2>
        <p className="text-sm text-forest-600">
          Checked in at: <strong>{formatWhen(stay?.checkedInAt)}</strong>
        </p>
        <button
          type="button"
          disabled={busy || Boolean(stay?.checkedInAt)}
          onClick={() => void recordCheckIn()}
          className="px-5 py-2.5 text-sm font-medium uppercase tracking-wide bg-forest-900 text-white disabled:opacity-50"
        >
          {stay?.checkedInAt ? 'Checked in' : 'Record check-in'}
        </button>
        <ul className="space-y-2 pt-2">
          {CHECK_IN_ITEMS.map(({ key, label }) => (
            <li key={key}>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(checkIn[key])}
                  disabled={busy}
                  onChange={(e) => toggleCheckIn(key, e.target.checked)}
                />
                {label}
              </label>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-white border border-sand-200 p-6 space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-forest-600">Orders during stay</h2>
        <form onSubmit={addOrder} className="grid sm:grid-cols-[1fr_120px_80px_auto] gap-2 items-end">
          <label className="block text-xs text-forest-600">
            Item / service
            <input
              className="mt-1 w-full border border-sand-200 px-3 py-2 text-sm"
              value={orderDesc}
              onChange={(e) => setOrderDesc(e.target.value)}
              placeholder="e.g. Dinner, firewood, laundry"
            />
          </label>
          <label className="block text-xs text-forest-600">
            Amount (INR)
            <input
              type="number"
              min={0}
              className="mt-1 w-full border border-sand-200 px-3 py-2 text-sm"
              value={orderAmount}
              onChange={(e) => setOrderAmount(e.target.value)}
            />
          </label>
          <label className="block text-xs text-forest-600">
            Qty
            <input
              type="number"
              min={1}
              className="mt-1 w-full border border-sand-200 px-3 py-2 text-sm"
              value={orderQty}
              onChange={(e) => setOrderQty(Math.max(1, Number(e.target.value)))}
            />
          </label>
          <button
            type="submit"
            disabled={busy}
            className="px-4 py-2 text-sm font-medium border border-forest-800 text-forest-900 disabled:opacity-50"
          >
            Add
          </button>
        </form>
        {orders.length > 0 ? (
          <table className="w-full text-sm">
            <thead className="text-left text-forest-500">
              <tr>
                <th className="py-2">Item</th>
                <th className="py-2">Qty</th>
                <th className="py-2">Amount</th>
                <th className="py-2 w-20" />
              </tr>
            </thead>
            <tbody>
              {orders.map((o, i) => (
                <tr key={`${o.description}-${i}`} className="border-t border-sand-100">
                  <td className="py-2">{o.description}</td>
                  <td className="py-2">{o.quantity}</td>
                  <td className="py-2">{formatInr(o.amount * (o.quantity || 1))}</td>
                  <td className="py-2">
                    <button
                      type="button"
                      className="text-xs text-red-700 underline"
                      disabled={busy}
                      onClick={() => void removeOrder(i)}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-forest-500">No extra orders yet.</p>
        )}
        <p className="text-sm font-medium">Orders subtotal: {formatInr(ordersPreviewTotal)}</p>
      </section>

      <section className="bg-white border border-sand-200 p-6 space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-forest-600">Check-out</h2>
        <p className="text-sm text-forest-600">
          Checked out at: <strong>{formatWhen(stay?.checkedOutAt)}</strong>
        </p>
        <ul className="space-y-2">
          {CHECK_OUT_ITEMS.map(({ key, label }) => (
            <li key={key}>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(checkOut[key])}
                  disabled={busy || booking.status === 'completed'}
                  onChange={(e) => toggleCheckOut(key, e.target.checked)}
                />
                {label}
              </label>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            disabled={busy || booking.status === 'completed'}
            onClick={() => void generateBill()}
            className="px-5 py-2.5 text-sm font-medium border border-sand-300 disabled:opacity-50"
          >
            Generate bill
          </button>
          <button
            type="button"
            disabled={busy || booking.status === 'completed'}
            onClick={() => void completeCheckOut()}
            className="px-5 py-2.5 text-sm font-medium uppercase tracking-wide bg-forest-900 text-white disabled:opacity-50"
          >
            Complete check-out
          </button>
          <label className="flex items-center gap-2 text-sm">
            <span>Mark paid</span>
            <select
              className="border border-sand-200 px-2 py-1.5"
              value={booking.paymentStatus}
              disabled={busy}
              onChange={(e) => void patchStay({ paymentStatus: e.target.value })}
            >
              <option value="unpaid">Unpaid</option>
              <option value="processing">Processing</option>
              <option value="paid">Paid</option>
              <option value="refunded">Refunded</option>
            </select>
          </label>
        </div>
      </section>

      <section id="admin-booking-bill" className="bg-white border border-sand-200 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-forest-600">Bill</h2>
          {bill?.generatedAt && (
            <button
              type="button"
              onClick={printBill}
              className="text-sm font-medium underline text-forest-800"
            >
              Print bill
            </button>
          )}
        </div>
        {!bill?.generatedAt ? (
          <p className="text-sm text-forest-500">Generate the bill before check-out or print.</p>
        ) : (
          <>
            <p className="text-sm text-forest-600">Generated: {formatWhen(bill.generatedAt)}</p>
            <table className="w-full text-sm max-w-lg">
              <tbody>
                <tr className="border-b border-sand-100">
                  <td className="py-2">
                    Room ({booking.nights} night{booking.nights === 1 ? '' : 's'})
                  </td>
                  <td className="py-2 text-right">{formatInr(bill.roomTotal ?? booking.totalAmount)}</td>
                </tr>
                {orders.map((o, i) => (
                  <tr key={i} className="border-b border-sand-100">
                    <td className="py-2">
                      {o.description} × {o.quantity}
                    </td>
                    <td className="py-2 text-right">{formatInr(o.amount * (o.quantity || 1))}</td>
                  </tr>
                ))}
                <tr>
                  <td className="py-3 font-semibold">Grand total</td>
                  <td className="py-3 text-right font-semibold">
                    {formatInr(bill.grandTotal ?? booking.totalAmount + ordersPreviewTotal)}
                  </td>
                </tr>
              </tbody>
            </table>
            <p className="text-sm capitalize">Payment status: {booking.paymentStatus}</p>
            <p className="text-sm">
              {booking.guestName} · {booking.guestEmail}
              {booking.guestPhone ? ` · ${booking.guestPhone}` : ''}
            </p>
          </>
        )}
      </section>
    </div>
  );
}