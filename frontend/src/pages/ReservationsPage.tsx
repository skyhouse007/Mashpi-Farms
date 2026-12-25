import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth, useUser } from '@clerk/react';
import { api } from '../api';
import type { Cottage } from '../types';
import {
  COTTAGES_FALLBACK,
  cottageDisplayName,
  getCottageBySlug,
  normalizeCottage,
} from '../data/cottagesFallback';
import { RESERVATION_GUEST_NOTE, RESERVATION_HIGHLIGHTS } from '../data/reservations';
import { isClerkEnabled } from '../config/clerk';
import { getGuestToken, getGuestUser } from '../guestAuth';
import { addMyBookingRef } from '../lib/myBookingRefs';
import { useLegacyGuestSignedIn } from '../hooks/useGuestSignedIn';
import { saveBookIntent, consumeBookIntent, type BookIntent } from '../lib/bookIntent';
import { ReservationsBookingSummary } from '../components/ReservationsBookingSummary';
import { ReservationsRoomCard } from '../components/ReservationsRoomCard';
import { ReservationsSearchSummary } from '../components/ReservationsSearchSummary';

type Step = 'search' | 'select' | 'guest';

type RoomGuests = { adults: number; children: number };

type AvailableCottage = {
  cottage: Cottage;
  available: boolean;
};

function nightsBetween(a: string, b: string) {
  const d0 = new Date(`${a}T12:00:00`);
  const d1 = new Date(`${b}T12:00:00`);
  return Math.max(0, Math.round((d1.getTime() - d0.getTime()) / 86400000));
}

function defaultCheckIn() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

function defaultCheckOut() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

function formatStayDate(iso: string) {
  if (!iso) return '';
  const d = new Date(`${iso}T12:00:00`);
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: '2-digit',
    weekday: 'short',
  }).format(d);
}

function formatSummaryDate(iso: string) {
  if (!iso) return '';
  const d = new Date(`${iso}T12:00:00`);
  return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(d);
}

function Counter({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="reservations-counter">
      <span className="reservations-counter__label">{label}</span>
      <div className="reservations-counter__control">
        <button
          type="button"
          className="reservations-counter__btn"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label={`Decrease ${label}`}
        >
          −
        </button>
        <span className="reservations-counter__value" aria-live="polite">
          {value}
        </span>
        <button
          type="button"
          className="reservations-counter__btn"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label={`Increase ${label}`}
        >
          +
        </button>
      </div>
    </div>
  );
}

function ReservationsSidebar() {
  return (
    <aside className="reservations-sidebar space-y-4">
      <div className="reservations-sidebar__note">
        <p className="font-medium mb-3">{RESERVATION_GUEST_NOTE.greeting}</p>
        <ul className="list-disc pl-5 space-y-2 text-sm leading-relaxed">
          {RESERVATION_GUEST_NOTE.policies.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className="mt-4 text-sm leading-relaxed">
          <strong className="font-semibold">{RESERVATION_GUEST_NOTE.blackout}</strong>
        </p>
      </div>
      <ul className="reservations-sidebar__highlights space-y-3 text-sm">
        {RESERVATION_HIGHLIGHTS.map((item) => (
          <li key={item.label} className="flex gap-2.5">
            <span aria-hidden>{item.icon}</span>
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}

type GuestProfileDefaults = { name?: string; email?: string };

function loginRedirectUrl(cottageSlug?: string) {
  const path = cottageSlug
    ? `/reservations?cottage=${encodeURIComponent(cottageSlug)}`
    : '/reservations';
  return `/login?redirect=${encodeURIComponent(path)}`;
}

function cottagesForReservationSearch(all: Cottage[], focusSlug: string): Cottage[] {
  if (!focusSlug) return all;
  const match = all.find((c) => c.slug === focusSlug);
  if (match) return [match];
  const fallback = getCottageBySlug(focusSlug);
  return fallback ? [fallback] : all;
}

export function ReservationsPage() {
  if (isClerkEnabled()) return <ReservationsPageClerk />;
  return <ReservationsPageLegacy />;
}

function ReservationsPageClerk() {
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const profileDefaults = useMemo((): GuestProfileDefaults | undefined => {
    if (!user) return undefined;
    return {
      name: user.fullName?.trim() || undefined,
      email: user.primaryEmailAddress?.emailAddress || undefined,
    };
  }, [user]);
  return <ReservationsFlow guestSignedIn={Boolean(isSignedIn)} profileDefaults={profileDefaults} />;
}

function ReservationsPageLegacy() {
  const guestSignedIn = useLegacyGuestSignedIn();
  const profileDefaults = useMemo((): GuestProfileDefaults | undefined => {
    const guest = getGuestUser();
    if (!guest) return undefined;
    return { name: guest.name, email: guest.email };
  }, [guestSignedIn]);
  return <ReservationsFlow guestSignedIn={guestSignedIn} profileDefaults={profileDefaults} />;
}

function ReservationsFlow({
  guestSignedIn,
  profileDefaults,
}: {
  guestSignedIn: boolean;
  profileDefaults?: GuestProfileDefaults;
}) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const focusCottageSlug = searchParams.get('cottage')?.trim() ?? '';
  const focusCottage = useMemo(
    () => (focusCottageSlug ? getCottageBySlug(focusCottageSlug) : undefined),
    [focusCottageSlug],
  );
  const today = defaultCheckIn();
  const [step, setStep] = useState<Step>('search');
  const [checkIn, setCheckIn] = useState(defaultCheckIn());
  const [checkOut, setCheckOut] = useState(defaultCheckOut());
  const [rooms, setRooms] = useState<RoomGuests[]>([{ adults: 2, children: 0 }]);
  const [promoCode, setPromoCode] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [available, setAvailable] = useState<AvailableCottage[]>([]);
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [requestSubmitted, setRequestSubmitted] = useState(false);
  const [requestCode, setRequestCode] = useState('');

  const nights = useMemo(() => (checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0), [checkIn, checkOut]);

  const selectedCottage = useMemo(() => {
    const slug = selectedSlugs[0];
    if (!slug) return null;
    return available.find((a) => a.cottage.slug === slug)?.cottage ?? null;
  }, [available, selectedSlugs]);

  const totalGuests = rooms.reduce((sum, r) => sum + r.adults + r.children, 0);

  useEffect(() => {
    setSelectedSlugs((prev) => prev.slice(0, rooms.length));
  }, [rooms.length]);

  function updateRoom(index: number, patch: Partial<RoomGuests>) {
    setRooms((list) => list.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  }

  function addRoom() {
    if (rooms.length >= 3) return;
    setRooms((list) => [...list, { adults: 2, children: 0 }]);
  }

  const loadAvailableCottages = useCallback(
    async (from = checkIn, to = checkOut) => {
      let cottages: Cottage[];
      try {
        cottages = await api.getCottages();
        if (!cottages.length) cottages = COTTAGES_FALLBACK;
      } catch {
        cottages = COTTAGES_FALLBACK;
      }

      cottages = cottagesForReservationSearch(cottages, focusCottageSlug).map(normalizeCottage);

      const maxGuestsNeeded = Math.max(...rooms.map((r) => r.adults + r.children), 1);

      return Promise.all(
        cottages.map(async (cottage) => {
          if (cottage.maxGuests < maxGuestsNeeded) {
            return { cottage, available: false };
          }
          try {
            const r = await api.checkAvailability(cottage.slug, from, to);
            return { cottage, available: r.available };
          } catch {
            return { cottage, available: true };
          }
        })
      );
    },
    [checkIn, checkOut, rooms, focusCottageSlug]
  );

  async function handleCheckAvailability(e: React.FormEvent) {
    e.preventDefault();
    setSearchError('');
    if (nights < 1) {
      setSearchError('Check-out must be after check-in.');
      return;
    }
    setSearching(true);
    try {
      const checked = await loadAvailableCottages();
      const open = checked.filter((c) => c.available);
      if (!open.length) {
        setSearchError(
          focusCottageSlug
            ? 'This cottage is not available for these dates. Try different dates or contact us.'
            : 'No cottages are available for these dates. Try different dates or contact us.',
        );
        setAvailable([]);
        return;
      }
      setAvailable(open);
      setSelectedSlugs([]);
      setStep('select');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSearching(false);
    }
  }

  function proceedToGuestStep(slug: string) {
    setSelectedSlugs([slug]);
    setSearchError('');
    setSubmitError('');
    setAcceptedTerms(false);
    setRequestSubmitted(false);
    setRequestCode('');
    if (profileDefaults?.name) setName(profileDefaults.name);
    if (profileDefaults?.email) setEmail(profileDefaults.email);
    setStep('guest');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function bookCottage(slug: string) {
    if (!guestSignedIn) {
      saveBookIntent({ slug, checkIn, checkOut });
      navigate(loginRedirectUrl(focusCottageSlug || slug));
      return;
    }
    proceedToGuestStep(slug);
  }

  const resumeBookIntent = useCallback(
    async (intent: BookIntent) => {
      if (intent.checkIn) setCheckIn(intent.checkIn);
      if (intent.checkOut) setCheckOut(intent.checkOut);
      if (intent.guests != null && intent.guests > 0) {
        setRooms([{ adults: intent.guests, children: 0 }]);
      }
      if (nightsBetween(intent.checkIn, intent.checkOut) < 1) {
        setSearchError('Your saved dates are invalid. Please search again.');
        return false;
      }
      setSearching(true);
      setSearchError('');
      try {
        const checked = await loadAvailableCottages(intent.checkIn, intent.checkOut);
        const open = checked.filter((c) => c.available);
        setAvailable(open);
        const chosen = open.find((c) => c.cottage.slug === intent.slug);
        if (!chosen) {
          setSearchError('That room is not available for your dates. Pick another room or change dates.');
          setStep('select');
          return false;
        }
        proceedToGuestStep(intent.slug);
        return true;
      } finally {
        setSearching(false);
      }
    },
    [loadAvailableCottages]
  );

  useEffect(() => {
    const intent = consumeBookIntent();
    if (!intent) return;
    void resumeBookIntent(intent);
  }, [resumeBookIntent]);

  const totalAdults = rooms.reduce((n, r) => n + r.adults, 0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCottage) return;
    if (!guestSignedIn) {
      saveBookIntent({ slug: selectedCottage.slug, checkIn, checkOut });
      navigate(loginRedirectUrl(focusCottageSlug || selectedCottage.slug));
      return;
    }
    if (!acceptedTerms) {
      setSubmitError('Please accept the terms and conditions to continue.');
      return;
    }
    setSubmitError('');
    setSubmitting(true);
    try {
      const booking = await api.createBooking(
        {
          cottageSlug: selectedCottage.slug,
          guestName: name,
          guestEmail: email,
          guestPhone: phone,
          checkInDate: checkIn,
          checkOutDate: checkOut,
          checkInTime: selectedCottage.checkInTime || '14:00',
          checkOutTime: selectedCottage.checkOutTime || '11:00',
          guests: totalGuests,
          specialRequests: [
            notes,
            promoCode && `Promo: ${promoCode}`,
            selectedSlugs.length > 1 && `Additional cottages requested: ${selectedSlugs.slice(1).join(', ')}`,
          ]
            .filter(Boolean)
            .join('\n'),
        },
        getGuestToken()
      );
      addMyBookingRef(booking.confirmationCode);
      setRequestCode(booking.confirmationCode || '');
      setRequestSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="reservations-page max-w-7xl mx-auto">
      <h1 className="reservations-page__title">Reservations</h1>

      <div className={step === 'search' ? 'reservations-layout reservations-layout--with-sidebar' : 'reservations-layout reservations-layout--full'}>
        <div className="reservations-layout__main">
          {step === 'search' && (
            <form onSubmit={handleCheckAvailability} className="reservations-panel">
              <div className="reservations-panel__bar">Search</div>
              <div className="reservations-panel__body space-y-6">
                {focusCottage && (
                  <p className="text-sm text-forest-700 leading-relaxed m-0">
                    Checking availability for{' '}
                    <strong className="font-semibold">{cottageDisplayName(focusCottage)}</strong>.{' '}
                    <Link to="/reservations" className="text-forest-900 underline underline-offset-2">
                      View all cottages
                    </Link>
                  </p>
                )}
                <div className="grid sm:grid-cols-2 gap-4">
                  <label className="reservations-field">
                    <span className="reservations-field__label">From</span>
                    <input
                      type="date"
                      required
                      min={today}
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="reservations-field__input"
                    />
                    <span className="reservations-field__hint">{formatStayDate(checkIn)}</span>
                  </label>
                  <label className="reservations-field">
                    <span className="reservations-field__label">To</span>
                    <input
                      type="date"
                      required
                      min={checkIn || today}
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="reservations-field__input"
                    />
                    <span className="reservations-field__hint">{formatStayDate(checkOut)}</span>
                  </label>
                </div>

                {rooms.map((room, index) => (
                  <div key={index} className="border border-sand-200 p-4 sm:p-5 space-y-4">
                    <p className="text-sm font-medium uppercase tracking-widest text-forest-700">
                      Room {index + 1}
                    </p>
                    <div className="flex flex-wrap gap-6">
                      <Counter
                        label="Adults"
                        value={room.adults}
                        min={1}
                        max={8}
                        onChange={(n) => updateRoom(index, { adults: n })}
                      />
                      <Counter
                        label="Children (7–12 years)"
                        value={room.children}
                        min={0}
                        max={6}
                        onChange={(n) => updateRoom(index, { children: n })}
                      />
                    </div>
                  </div>
                ))}

                {rooms.length < 3 && (
                  <button type="button" className="reservations-add-room" onClick={addRoom}>
                    + Add another room
                  </button>
                )}

                <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
                  <label className="reservations-field flex-1">
                    <span className="reservations-field__label sr-only">Promo code</span>
                    <input
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="Promo Code"
                      className="reservations-field__input"
                    />
                  </label>
                  <button type="submit" className="reservations-cta" disabled={searching}>
                    {searching ? 'Checking…' : 'Check availability'}
                  </button>
                </div>

                {searchError && <p className="text-sm text-red-700">{searchError}</p>}
              </div>
            </form>
          )}

          {step === 'select' && (
            <div className="space-y-0">
              <ReservationsSearchSummary
                checkInLabel={formatStayDate(checkIn)}
                checkOutLabel={formatStayDate(checkOut)}
                roomCount={rooms.length}
                guestCount={totalGuests}
                promoCode={promoCode}
                onModify={() => setStep('search')}
              />
              <div className="reservations-panel reservations-panel--flush-top">
                <div className="reservations-panel__bar">
                  Select room ({totalAdults} Adult{totalAdults > 1 ? 's' : ''})
                </div>
                <div className="reservations-panel__body space-y-6">
                  <ul className="space-y-8 list-none m-0 p-0">
                    {available.map(({ cottage }) => (
                      <li key={cottage.slug}>
                        <ReservationsRoomCard
                          cottage={cottage}
                          nights={nights}
                          selected={selectedSlugs.includes(cottage.slug)}
                          onBook={bookCottage}
                        />
                      </li>
                    ))}
                  </ul>
                  {searchError && <p className="text-sm text-red-700">{searchError}</p>}
                </div>
              </div>
            </div>
          )}

          {step === 'guest' && selectedCottage && (
            <div className="space-y-0">
              <ReservationsSearchSummary
                checkInLabel={formatStayDate(checkIn)}
                checkOutLabel={formatStayDate(checkOut)}
                roomCount={rooms.length}
                guestCount={totalGuests}
                promoCode={promoCode}
                onModify={() => setStep('search')}
              />
              <form onSubmit={handleSubmit} className="reservations-panel reservations-panel--flush-top">
                <div className="reservations-panel__bar">Guest information</div>
                <div className="reservations-panel__body">
                  <div className="reservations-guest-checkout">
                    {requestSubmitted ? (
                      <div className="reservations-guest-checkout__requested">
                        <p className="reservations-guest-checkout__requested-eyebrow">Thank you</p>
                        <h2 className="reservations-guest-checkout__requested-title">
                          Your booking is requested!
                        </h2>
                        <p className="reservations-guest-checkout__requested-lead">
                          You&apos;ll get an official call right back from the Mashpi team to confirm your
                          stay.
                        </p>
                        {requestCode && (
                          <p className="reservations-guest-checkout__requested-ref">
                            Reference: <span className="font-mono">{requestCode}</span>
                          </p>
                        )}
                        <Link
                          to="/account"
                          className="reservations-cta reservations-cta--book mt-6 inline-block text-center"
                        >
                          View in my account
                        </Link>
                        <button
                          type="button"
                          className="reservations-cta reservations-cta--book mt-6"
                          onClick={() => {
                            setRequestSubmitted(false);
                            setRequestCode('');
                            setStep('search');
                          }}
                        >
                          Plan another stay
                        </button>
                      </div>
                    ) : (
                    <div className="reservations-guest-checkout__form space-y-4">
                      <button
                        type="button"
                        className="reservations-guest-checkout__back text-sm text-[#666] hover:text-[#2a2a2a] mb-1"
                        onClick={() => setStep('select')}
                      >
                        ← Back to rooms
                      </button>

                      <label className="reservations-field block">
                        <span className="sr-only">First name and last name</span>
                        <input
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="reservations-field__input reservations-guest-field"
                          placeholder="First Name and Last Name"
                          autoComplete="name"
                        />
                      </label>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="reservations-field block min-w-0">
                          <span className="sr-only">Email address</span>
                          <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="reservations-field__input reservations-guest-field"
                            placeholder="Email Address"
                            autoComplete="email"
                          />
                        </label>
                        <label className="reservations-field block min-w-0">
                          <span className="sr-only">Phone</span>
                          <div className="reservations-phone-field reservations-guest-field">
                            <span className="reservations-phone-field__prefix" aria-hidden>
                              <span className="reservations-phone-field__flag">🇮🇳</span>
                              +91
                              <svg className="w-3 h-3 opacity-60" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
                                <path
                                  fillRule="evenodd"
                                  d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.25a.75.75 0 01-1.06 0L5.21 8.29a.75.75 0 01.02-1.08z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </span>
                            <input
                              type="tel"
                              required
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              className="reservations-field__input reservations-phone-field__input"
                              placeholder="Enter phone number"
                              autoComplete="tel-national"
                            />
                          </div>
                        </label>
                      </div>

                      <label className="reservations-field block">
                        <span className="sr-only">Special requests</span>
                        <textarea
                          rows={4}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          className="reservations-field__input reservations-guest-field resize-y min-h-[6.5rem]"
                          placeholder="Special Requests"
                        />
                      </label>

                      <p className="reservations-guest-checkout__urgency">Book your stay before the prices go up!</p>

                      <label className="reservations-terms flex gap-2.5 items-start cursor-pointer">
                        <input
                          type="checkbox"
                          checked={acceptedTerms}
                          onChange={(e) => setAcceptedTerms(e.target.checked)}
                          className="reservations-terms__checkbox mt-0.5"
                        />
                        <span className="text-sm text-[#4a4a4a] leading-snug">
                          By completing this reservation you are accepting our{' '}
                          <Link to="/cancellation-refund" className="reservations-terms__link">
                            Terms &amp; Conditions
                          </Link>
                        </span>
                      </label>

                      {submitError && <p className="text-sm text-red-700">{submitError}</p>}

                      <div className="reservations-guest-checkout__submit">
                        <button type="submit" className="reservations-cta reservations-cta--book" disabled={submitting}>
                          {submitting ? 'Sending request…' : 'Book now'}
                        </button>
                      </div>
                    </div>
                    )}

                    <ReservationsBookingSummary
                      cottage={selectedCottage}
                      dateRangeLabel={`${formatSummaryDate(checkIn)} - ${formatSummaryDate(checkOut)}`}
                      nights={nights}
                      roomCount={rooms.length}
                      adultCount={totalAdults}
                    />
                  </div>
                </div>
              </form>
            </div>
          )}
        </div>

        {step === 'search' && <ReservationsSidebar />}
      </div>

      <p className="mt-10 text-sm text-forest-600">
        Prefer to browse first?{' '}
        <Link to="/cottages" className="text-forest-900 underline underline-offset-2">
          View all cottages
        </Link>
      </p>
    </div>
  );
}