import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Cottage } from '../types';
import { api } from '../api';
import { addMyBookingRef } from '../lib/myBookingRefs';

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

export function BookingPanel({ cottage }: { cottage: Cottage }) {
  const today = new Date().toISOString().slice(0, 10);
  const taxesPerNight = Math.round(cottage.pricePerNight * 0.18);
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
  const [requestSubmitted, setRequestSubmitted] = useState(false);
  const [requestCode, setRequestCode] = useState('');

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
      addMyBookingRef(booking.confirmationCode);
      setRequestCode(booking.confirmationCode || '');
      setRequestSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed');
    } finally {
      setLoading(false);
    }
  }

  if (requestSubmitted) {
    return (
      <div className="booking-panel p-4 sm:p-5 md:p-6 lg:sticky lg:top-[calc(var(--site-header-stack-h)+1rem)]">
        <p className="reservations-guest-checkout__requested-eyebrow">Thank you</p>
        <h2 className="reservations-guest-checkout__requested-title text-2xl sm:text-3xl">
          Your booking is requested!
        </h2>
        <p className="reservations-guest-checkout__requested-lead text-base">
          You&apos;ll get an official call right back from the Mashpi team.
        </p>
        {requestCode && (
          <p className="reservations-guest-checkout__requested-ref mt-3">
            Reference: <span className="font-mono">{requestCode}</span>
          </p>
        )}
        <Link
          to="/account"
          className="reservations-cta reservations-cta--book mt-6 inline-block text-center w-full"
        >
          View in my account
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="booking-panel p-4 sm:p-5 md:p-6 lg:sticky lg:top-[calc(var(--site-header-stack-h)+1rem)]"
    >
      <p className="reservations-field__label mb-3">Reserve</p>
      <div className="mb-6 pb-6 border-b border-sand-200">
        <p className="reservations-room-card__from-line justify-start">
          <span className="reservations-room-card__price-amount">{formatInr(cottage.pricePerNight)}</span>
          <span className="reservations-room-card__price-unit">INR / Night</span>
        </p>
        <p className="reservations-room-card__taxes-line !text-left mt-1.5">
          Plus {formatInr(taxesPerNight)} In Taxes &amp; Fees/Night
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <label className="reservations-field">
          <span className="reservations-field__label">Check-in</span>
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
            className="reservations-field__input"
          />
        </label>
        <label className="reservations-field">
          <span className="reservations-field__label">Check-out</span>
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
            className="reservations-field__input"
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <label className="reservations-field">
          <span className="reservations-field__label">Arrival time</span>
          <input
            type="time"
            value={checkInTime}
            onChange={(e) => setCheckInTime(e.target.value)}
            className="reservations-field__input"
          />
        </label>
        <label className="reservations-field">
          <span className="reservations-field__label">Departure time</span>
          <input
            type="time"
            value={checkOutTime}
            onChange={(e) => setCheckOutTime(e.target.value)}
            className="reservations-field__input"
          />
        </label>
      </div>

      <label className="reservations-field block mb-4">
        <span className="reservations-field__label">Guests</span>
        <select
          value={guests}
          onChange={(e) => setGuests(Number(e.target.value))}
          className="reservations-field__input"
        >
          {Array.from({ length: cottage.maxGuests }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n} guest{n > 1 ? 's' : ''}
            </option>
          ))}
        </select>
      </label>

      {nights > 0 && (
        <p className="text-sm text-[#4a4a4a] mb-4 border-t border-sand-200 pt-4 tabular-nums">
          {nights} night{nights > 1 ? 's' : ''} · <strong className="text-[#2d2d2d]">{formatInr(total)}</strong>
          {availability === true && <span className="block text-[#5c5c5c] mt-1">Dates available</span>}
        </p>
      )}

      <label className="reservations-field block mb-4">
        <span className="reservations-field__label">Full name</span>
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="reservations-field__input"
        />
      </label>
      <label className="reservations-field block mb-4">
        <span className="reservations-field__label">Email</span>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="reservations-field__input"
        />
      </label>
      <label className="reservations-field block mb-4">
        <span className="reservations-field__label">Phone</span>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="reservations-field__input"
        />
      </label>
      <label className="reservations-field block mb-4">
        <span className="reservations-field__label">Special requests</span>
        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="reservations-field__input resize-y"
        />
      </label>

      {error && <p className="text-sm text-red-700 mb-4">{error}</p>}

      <button type="submit" disabled={loading} className="reservations-cta w-full">
        {loading ? 'Sending request…' : 'Book now'}
      </button>
      <p className="text-xs text-[#666] mt-4 text-center leading-relaxed">
        Our team will call you to confirm your stay.
      </p>
    </form>
  );
}