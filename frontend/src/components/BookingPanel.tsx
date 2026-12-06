import { useState } from 'react';
import type { Cottage } from '../types';
import { api } from '../api';

function formatInr(n: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(
    n
  );
}

function nightsBetween(a: string, b: string) {
  const d0 = new Date(a);
  const d1 = new Date(b);
  return Math.max(0, Math.round((d1.getTime() - d0.getTime()) / 86400000));
}

export function BookingPanel({
  cottage,
  bookingDisabled = false,
}: {
  cottage: Cottage;
  bookingDisabled?: boolean;
}) {
  const today = new Date().toISOString().slice(0, 10);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [checkInTime, setCheckInTime] = useState(cottage.checkInTime || '14:00');
  const [checkOutTime, setCheckOutTime] = useState(cottage.checkOutTime || '11:00');
  const [guests, setGuests] = useState(2);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [availability, setAvailability] = useState<boolean | null>(null);

  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;
  const total = nights * cottage.pricePerNight;

  async function checkDates() {
    if (!checkIn || !checkOut) return;
    setError('');
    try {
      const r = await api.checkAvailability(cottage.slug, checkIn, checkOut);
      setAvailability(r.available);
      if (r.checkInTime) setCheckInTime(r.checkInTime);
      if (r.checkOutTime) setCheckOutTime(r.checkOutTime);
      if (!r.available) setError('These dates are already reserved.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not check availability');
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (nights < 1) {
      setError('Select valid check-in and check-out dates.');
      return;
    }
    setLoading(true);
    try {
      const booking = await api.createBooking({
        cottageSlug: cottage.slug,
        guestName: name,
        guestEmail: email,
        guestPhone: phone,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        checkInTime,
        checkOutTime,
        guests,
        specialRequests: notes,
      });
      const checkout = await api.createCheckout(booking._id);
      window.location.href = checkout.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-forest-800/10 p-5 sm:p-8 shadow-xl shadow-forest-900/5 lg:sticky lg:top-56"
    >
      <p className="text-xs uppercase tracking-widest text-gold-500 mb-2">Reserve</p>
      <p className="font-display text-3xl text-forest-950 mb-1">{formatInr(cottage.pricePerNight)}</p>
      <p className="text-sm text-forest-600 mb-6">per night · taxes as applicable</p>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <label className="text-xs uppercase tracking-wide text-forest-600">
          Check-in
          <input
            type="date"
            required
            min={today}
            value={checkIn}
            onChange={(e) => {
              setCheckIn(e.target.value);
              setAvailability(null);
            }}
            onBlur={checkDates}
            className="mt-1 w-full border border-sand-200 px-3 py-2 text-sm"
          />
        </label>
        <label className="text-xs uppercase tracking-wide text-forest-600">
          Check-out
          <input
            type="date"
            required
            min={checkIn || today}
            value={checkOut}
            onChange={(e) => {
              setCheckOut(e.target.value);
              setAvailability(null);
            }}
            onBlur={checkDates}
            className="mt-1 w-full border border-sand-200 px-3 py-2 text-sm"
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <label className="text-xs uppercase tracking-wide text-forest-600">
          Arrival time
          <input
            type="time"
            value={checkInTime}
            onChange={(e) => setCheckInTime(e.target.value)}
            className="mt-1 w-full border border-sand-200 px-3 py-2 text-sm"
          />
        </label>
        <label className="text-xs uppercase tracking-wide text-forest-600">
          Departure time
          <input
            type="time"
            value={checkOutTime}
            onChange={(e) => setCheckOutTime(e.target.value)}
            className="mt-1 w-full border border-sand-200 px-3 py-2 text-sm"
          />
        </label>
      </div>

      <label className="text-xs uppercase tracking-wide text-forest-600 block mb-4">
        Guests
        <select
          value={guests}
          onChange={(e) => setGuests(Number(e.target.value))}
          className="mt-1 w-full border border-sand-200 px-3 py-2 text-sm"
        >
          {Array.from({ length: cottage.maxGuests }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n} guest{n > 1 ? 's' : ''}
            </option>
          ))}
        </select>
      </label>

      {nights > 0 && (
        <p className="text-sm text-forest-800 mb-4 border-t border-sand-200 pt-4">
          {nights} night{nights > 1 ? 's' : ''} · <strong>{formatInr(total)}</strong>
          {availability === true && (
            <span className="block text-forest-600 mt-1">Dates available</span>
          )}
        </p>
      )}

      <label className="text-xs uppercase tracking-wide text-forest-600 block mb-2">
        Full name
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1 w-full border border-sand-200 px-3 py-2 text-sm"
        />
      </label>
      <label className="text-xs uppercase tracking-wide text-forest-600 block mb-2">
        Email
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1 w-full border border-sand-200 px-3 py-2 text-sm"
        />
      </label>
      <label className="text-xs uppercase tracking-wide text-forest-600 block mb-2">
        Phone
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="mt-1 w-full border border-sand-200 px-3 py-2 text-sm"
        />
      </label>
      <label className="text-xs uppercase tracking-wide text-forest-600 block mb-4">
        Special requests
        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="mt-1 w-full border border-sand-200 px-3 py-2 text-sm"
        />
      </label>

      {bookingDisabled && (
        <p className="text-sm text-forest-600 mb-4 bg-sand-100 px-3 py-2">
          Booking is unavailable until the API is running.
        </p>
      )}

      {error && <p className="text-sm text-red-700 mb-4">{error}</p>}

      <button
        type="submit"
        disabled={loading || bookingDisabled}
        className="btn-primary w-full disabled:opacity-60"
      >
        {loading ? 'Processing…' : 'Continue to payment'}
      </button>
      <p className="text-xs text-forest-500 mt-4 text-center">
        Secure checkout via Stripe · Demo mode without API keys
      </p>
    </form>
  );
}