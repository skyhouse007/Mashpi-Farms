import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getToken } from '../../auth';
import { api } from '../../api';
import type { Booking, Cottage } from '../../types';
import { COTTAGES_FALLBACK, cottageDisplayName } from '../../data/cottagesFallback';

function formatInr(n: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(
    n
  );
}

function isoDate(d: Date) {
  return d.toISOString().slice(0, 10);
}

function formatStayRange(checkIn: string, checkOut: string) {
  const inD = new Date(checkIn);
  const outD = new Date(checkOut);
  return `${inD.toLocaleDateString()} → ${outD.toLocaleDateString()}`;
}

function defaultRange() {
  const from = new Date();
  const to = new Date();
  to.setMonth(to.getMonth() + 12);
  return { from: isoDate(from), to: isoDate(to) };
}

function mergeBookingsRange(
  prev: { from: string; to: string },
  checkIn: string,
  checkOut: string
): { from: string; to: string } {
  let { from, to } = prev;
  if (checkIn && checkIn < from) from = checkIn;
  if (checkOut && checkOut > to) to = checkOut;
  return from === prev.from && to === prev.to ? prev : { from, to };
}

function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function addMonths(d: Date, n: number) {
  return startOfMonth(new Date(d.getFullYear(), d.getMonth() + n, 1));
}

function occupiedNightSet(bookings: Booking[]) {
  const set = new Set<string>();
  for (const b of bookings) {
    if (b.status === 'cancelled') continue;
    const end = new Date(b.checkOutDate);
    end.setHours(0, 0, 0, 0);
    const cursor = new Date(b.checkInDate);
    cursor.setHours(0, 0, 0, 0);
    while (cursor < end) {
      set.add(isoDate(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
  }
  return set;
}

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

type BookingToolView = 'calendar' | 'reservation';

const MAX_GUEST_ID_FILE_BYTES = 2.5 * 1024 * 1024;

function bookingToolTabClass(active: boolean) {
  return `text-xs font-semibold uppercase tracking-widest px-3 py-2 border transition-colors ${
    active
      ? 'admin-nav-link--active border-[#66140e]'
      : 'border-sand-200 bg-white text-forest-800 hover:border-forest-700'
  }`;
}

function CottageBookingCalendar({
  bookings,
  month,
  onPrevMonth,
  onNextMonth,
}: {
  bookings: Booking[];
  month: Date;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}) {
  const occupied = useMemo(() => occupiedNightSet(bookings), [bookings]);
  const today = isoDate(new Date());

  const { year, monthIndex, cells } = useMemo(() => {
    const y = month.getFullYear();
    const m = month.getMonth();
    const first = new Date(y, m, 1);
    const pad = first.getDay();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const list: (number | null)[] = [];
    for (let i = 0; i < pad; i++) list.push(null);
    for (let day = 1; day <= daysInMonth; day++) list.push(day);
    return { year: y, monthIndex: m, cells: list };
  }, [month]);

  const monthLabel = month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  return (
    <div className="admin-cottage-calendar">
      <div className="flex items-center justify-between gap-3 mb-4">
        <button
          type="button"
          className="admin-cottage-calendar__nav"
          onClick={onPrevMonth}
          aria-label="Previous month"
        >
          ←
        </button>
        <p className="admin-cottage-calendar__month">{monthLabel}</p>
        <button
          type="button"
          className="admin-cottage-calendar__nav"
          onClick={onNextMonth}
          aria-label="Next month"
        >
          →
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[0.65rem] sm:text-xs font-semibold uppercase tracking-wide mb-2">
        {WEEKDAY_LABELS.map((label) => (
          <span key={label} className="admin-cottage-calendar__weekday">
            {label}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {cells.map((day, idx) => {
          if (day === null) {
            return <span key={`pad-${idx}`} className="aspect-square" aria-hidden />;
          }
          const key = isoDate(new Date(year, monthIndex, day));
          const reserved = occupied.has(key);
          const isToday = key === today;
          return (
            <span
              key={key}
              className={`admin-cottage-calendar__day${
                reserved ? ' admin-cottage-calendar__day--reserved' : ''
              }${isToday && !reserved ? ' admin-cottage-calendar__day--today' : ''}`}
              title={reserved ? 'Reserved' : undefined}
            >
              {day}
            </span>
          );
        })}
      </div>
      <p className="admin-cottage-calendar__legend">
        <span className="inline-flex items-center gap-1.5">
          <span className="admin-cottage-calendar__swatch--reserved" aria-hidden />
          Reserved night
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="admin-cottage-calendar__swatch--today" aria-hidden />
          Today
        </span>
      </p>
    </div>
  );
}

export function AdminCottagesPage() {
  const token = getToken();
  const [cottages, setCottages] = useState<Cottage[]>([]);
  const [loadingCottages, setLoadingCottages] = useState(true);
  const [loadHint, setLoadHint] = useState('');
  const [cottageSource, setCottageSource] = useState<'admin' | 'public' | 'fallback' | 'empty'>('empty');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [editing, setEditing] = useState<Cottage | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [bookingsRange, setBookingsRange] = useState(defaultRange);

  const [reserveCheckIn, setReserveCheckIn] = useState('');
  const [reserveCheckOut, setReserveCheckOut] = useState('');
  const [reserveName, setReserveName] = useState('');
  const [reserveEmail, setReserveEmail] = useState('');
  const [reservePhone, setReservePhone] = useState('');
  const [reserveGuests, setReserveGuests] = useState(2);
  const [reserveNotes, setReserveNotes] = useState('');
  const [reservePaid, setReservePaid] = useState(false);
  const [reserveGuestId, setReserveGuestId] = useState('');
  const [reserveIdDocument, setReserveIdDocument] = useState('');
  const [reserveIdDocumentName, setReserveIdDocumentName] = useState('');
  const [reserveIdUploading, setReserveIdUploading] = useState(false);
  const [imageKitUploadReady, setImageKitUploadReady] = useState<boolean | null>(null);
  const [heroUploading, setHeroUploading] = useState(false);
  const [checkingAvail, setCheckingAvail] = useState(false);
  const [slotAvailable, setSlotAvailable] = useState<boolean | null>(null);
  const [creating, setCreating] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => startOfMonth(new Date()));
  const [bookingToolView, setBookingToolView] = useState<BookingToolView>('calendar');

  const selected = useMemo(() => cottages.find((c) => c._id === selectedId) ?? null, [cottages, selectedId]);
  const canManageBookings = cottageSource === 'admin';

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoadingCottages(true);
      setLoadHint('');
      setError('');

      try {
        const list = await api.adminCottages(token);
        if (cancelled) return;
        setCottages(list);
        setCottageSource(list.length ? 'admin' : 'empty');
        setSelectedId((id) => id ?? list[0]?._id ?? null);
        if (!list.length) {
          setLoadHint('No cottages in the database. In the backend folder run: npm run seed');
        }
        return;
      } catch (adminErr) {
        if (cancelled) return;
        const adminMessage = adminErr instanceof Error ? adminErr.message : 'Admin API unavailable';
        const adminNeedsSignIn =
          /authentication required|invalid or expired token|admin access required/i.test(adminMessage);

        try {
          const publicList = await api.getCottages();
          if (publicList.length) {
            setCottages(publicList);
            setCottageSource('public');
            setSelectedId((id) => id ?? publicList[0]?._id ?? null);
            setLoadHint(
              adminNeedsSignIn
                ? 'Sign in at /admin to manage bookings and uploads. Showing live cottage list (read-only).'
                : `Admin API error (${adminMessage}). Showing live cottage list (read-only).`,
            );
            setError(adminNeedsSignIn ? '' : adminMessage);
            return;
          }
        } catch (publicErr) {
          const publicMessage = publicErr instanceof Error ? publicErr.message : '';
          const apiOffline =
            /cannot reach the mashpi api/i.test(adminMessage) ||
            /cannot reach the mashpi api/i.test(publicMessage);

          setCottages(COTTAGES_FALLBACK);
          setCottageSource('fallback');
          setSelectedId((id) => id ?? COTTAGES_FALLBACK[0]?._id ?? null);
          setLoadHint(
            apiOffline
              ? 'API offline — showing demo cottages only. Start backend (npm run dev in backend) and frontend (npm run dev), then sign in at /admin.'
              : 'Could not load cottages from the API. Showing demo data.',
          );
          setError(apiOffline ? publicMessage || adminMessage : publicMessage || adminMessage);
          return;
        }

        setCottages(COTTAGES_FALLBACK);
        setCottageSource('fallback');
        setSelectedId((id) => id ?? COTTAGES_FALLBACK[0]?._id ?? null);
        setLoadHint('No cottages returned from the API. Run npm run seed in the backend folder.');
        setError(adminMessage);
      } finally {
        if (!cancelled) setLoadingCottages(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const loadBookings = useCallback(async (cottageId: string) => {
    setLoadingBookings(true);
    setError('');
    try {
      const list = await api.adminCottageBookings(token, cottageId, bookingsRange.from, bookingsRange.to);
      setBookings(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load bookings');
      setBookings([]);
    } finally {
      setLoadingBookings(false);
    }
  }, [token, bookingsRange.from, bookingsRange.to]);

  useEffect(() => {
    if (!selectedId || !canManageBookings) {
      setBookings([]);
      return;
    }
    loadBookings(selectedId);
  }, [selectedId, loadBookings, canManageBookings]);

  useEffect(() => {
    if (!canManageBookings) {
      setImageKitUploadReady(null);
      return;
    }
    let cancelled = false;
    api
      .adminUploadStatus(token)
      .then((status) => {
        if (!cancelled) setImageKitUploadReady(status.imageKit);
      })
      .catch(() => {
        if (!cancelled) setImageKitUploadReady(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token, canManageBookings]);

  useEffect(() => {
    setCalendarMonth(startOfMonth(new Date()));
    setBookingToolView('calendar');
  }, [selectedId]);

  useEffect(() => {
    if (!selected?.slug || !reserveCheckIn || !reserveCheckOut) {
      setSlotAvailable(null);
      return;
    }
    setCheckingAvail(true);
    const timer = window.setTimeout(() => {
      api
        .checkAvailability(selected.slug, reserveCheckIn, reserveCheckOut)
        .then((r) => setSlotAvailable(r.available))
        .catch(() => setSlotAvailable(null))
        .finally(() => setCheckingAvail(false));
    }, 350);
    return () => window.clearTimeout(timer);
  }, [selected?.slug, reserveCheckIn, reserveCheckOut]);

  async function saveCottage() {
    if (!editing) return;
    setSaving(true);
    setMessage('');
    try {
      const updated = await api.updateCottage(token, editing._id, {
        name: editing.name,
        tagline: editing.tagline,
        pricePerNight: editing.pricePerNight,
        description: editing.description,
        heroImage: editing.heroImage,
        isActive: (editing as Cottage & { isActive?: boolean }).isActive ?? true,
      });
      setCottages((prev) => prev.map((c) => (c._id === updated._id ? updated : c)));
      setMessage('Cottage details saved.');
      setEditing(null);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  async function onGuestIdFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) {
      setReserveIdDocument('');
      setReserveIdDocumentName('');
      return;
    }
    if (file.size > MAX_GUEST_ID_FILE_BYTES) {
      setError('ID document must be 2.5 MB or smaller.');
      e.target.value = '';
      return;
    }
    if (!canManageBookings) {
      setError('Connect the admin API before uploading guest IDs.');
      e.target.value = '';
      return;
    }
    if (imageKitUploadReady === false) {
      setError(
        'ImageKit is not configured on the API. Set IMAGEKIT_PRIVATE_KEY and IMAGEKIT_URL_ENDPOINT on the backend host, then restart.'
      );
      e.target.value = '';
      return;
    }
    setReserveIdUploading(true);
    setError('');
    try {
      const uploaded = await api.adminUploadFile(token, file, 'guest-ids');
      setReserveIdDocument(uploaded.url);
      setReserveIdDocumentName(file.name);
    } catch (err) {
      setReserveIdDocument('');
      setReserveIdDocumentName('');
      e.target.value = '';
      setError(err instanceof Error ? err.message : 'Could not upload ID document to ImageKit.');
    } finally {
      setReserveIdUploading(false);
    }
  }

  async function onHeroImageFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    if (file.size > MAX_GUEST_ID_FILE_BYTES) {
      setMessage('Image must be 2.5 MB or smaller.');
      e.target.value = '';
      return;
    }
    setHeroUploading(true);
    setMessage('');
    try {
      const uploaded = await api.adminUploadFile(token, file, 'cottages');
      setEditing({ ...editing, heroImage: uploaded.url });
      setMessage('Hero image saved to ImageKit — click Save to update the cottage.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Hero upload failed.');
    } finally {
      setHeroUploading(false);
      e.target.value = '';
    }
  }

  async function createReservation(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    if (creating || reserveIdUploading) return;
    setCreating(true);
    setError('');
    const savedCheckIn = reserveCheckIn;
    const savedCheckOut = reserveCheckOut;
    try {
      const booking = await api.adminCreateBooking(token, {
        cottageId: selected._id,
        guestName: reserveName.trim(),
        guestEmail: reserveEmail.trim(),
        guestPhone: reservePhone.trim() || undefined,
        guestIdNumber: reserveGuestId.trim() || undefined,
        guestIdDocument: reserveIdDocument || undefined,
        guestIdDocumentName: reserveIdDocumentName || undefined,
        checkInDate: reserveCheckIn,
        checkOutDate: reserveCheckOut,
        guests: reserveGuests,
        specialRequests: reserveNotes.trim() || undefined,
        status: 'confirmed',
        paymentStatus: reservePaid ? 'paid' : 'unpaid',
      });
      const nextRange = mergeBookingsRange(bookingsRange, savedCheckIn, savedCheckOut);
      setBookingsRange(nextRange);
      setMessage(
        `Reservation saved (${booking.confirmationCode}) — ${selected.name}, ${formatStayRange(savedCheckIn, savedCheckOut)}.`
      );
      setReserveCheckIn('');
      setReserveCheckOut('');
      setReserveName('');
      setReserveEmail('');
      setReservePhone('');
      setReserveGuestId('');
      setReserveIdDocument('');
      setReserveIdDocumentName('');
      setReserveNotes('');
      setReservePaid(false);
      setSlotAvailable(null);
      setBookingToolView('calendar');
      setCalendarMonth(startOfMonth(new Date(savedCheckIn)));
      const list = await api.adminCottageBookings(token, selected._id, nextRange.from, nextRange.to);
      setBookings(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create booking');
    } finally {
      setCreating(false);
    }
  }

  return (
    <div>
      <h1 className="font-display text-3xl sm:text-4xl text-forest-950 mb-2">Cottages &amp; availability</h1>
      <p className="text-sm text-forest-600 mb-6 max-w-2xl">
        Select a cottage to see reserved dates and block or book a stay. Guest bookings use the same calendar — overlapping
        dates show as unavailable on the website.
      </p>

      {message && (
        <p className="text-sm text-forest-700 mb-3">
          {message}{' '}
          <Link to="/admin/bookings" className="font-medium underline text-forest-900">
            Open Bookings
          </Link>
        </p>
      )}
      {loadHint && <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 px-3 py-2 mb-3">{loadHint}</p>}
      {error && <p className="text-sm text-red-700 mb-3">{error}</p>}

      <div className="grid xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-8 items-start">
        <div className="space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-forest-600">Cottages</h2>
          {loadingCottages ? (
            <p className="text-sm text-forest-600">Loading cottages…</p>
          ) : cottages.length === 0 ? (
            <p className="text-sm text-forest-600">No cottages to show.</p>
          ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {cottages.map((c) => {
              const active = c._id === selectedId;
              return (
                <article
                  key={c._id}
                  className={`bg-white border overflow-hidden text-left transition ${
                    active ? 'border-forest-800 ring-1 ring-forest-800/20' : 'border-sand-200 hover:border-sand-300'
                  }`}
                >
                  <button type="button" className="w-full text-left" onClick={() => setSelectedId(c._id)}>
                    <img src={c.heroImage} alt="" className="w-full h-36 object-cover" />
                    <div className="p-4">
                      <h3 className="font-display text-xl text-forest-950">{cottageDisplayName(c)}</h3>
              <p className="text-sm text-forest-600 mt-1">{formatInr(c.pricePerNight)} / night</p>
                      <p className="text-xs text-forest-500 mt-2">
                        {c.maxGuests} guests · {c.bedrooms} BHK
                        {c.isActive === false && <span className="text-red-600"> · Inactive</span>}
                      </p>
                    </div>
                  </button>
                  <div className="px-4 pb-4 flex flex-wrap gap-4">
              <button
                type="button"
                      className="text-xs uppercase tracking-wide text-forest-800 border-b border-gold-400"
                onClick={() => setEditing({ ...c })}
              >
                Edit basics
              </button>
              {cottageSource === 'admin' && (
                <Link
                  to={`/admin/cottages/${c._id}/photo-tour`}
                  className="text-xs uppercase tracking-wide text-forest-800 border-b border-gold-400"
                >
                  Photo tour
                </Link>
              )}
            </div>
          </article>
              );
            })}
          </div>
          )}
        </div>

        {selected && !loadingCottages && (
          <div className="space-y-4 min-w-0">
            <header>
              <h2 className="font-display text-2xl text-forest-950">{cottageDisplayName(selected)}</h2>
              {canManageBookings && (
                <p className="mt-2">
                  <Link
                    to={`/admin/cottages/${selected._id}/photo-tour`}
                    className="text-sm font-semibold text-forest-800 underline underline-offset-2"
                  >
                    Manage photo tour categories
                  </Link>
                </p>
              )}
              <p className="text-sm text-forest-600 mt-1">
                Showing confirmed and pending stays through{' '}
                {new Date(bookingsRange.to).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}.
              </p>
              <nav className="mt-4 flex flex-wrap gap-2" aria-label="Cottage booking tools">
                <button
                  type="button"
                  className={bookingToolTabClass(bookingToolView === 'calendar')}
                  aria-current={bookingToolView === 'calendar' ? 'page' : undefined}
                  onClick={() => setBookingToolView('calendar')}
                >
                  Booking calendar
                </button>
                <button
                  type="button"
                  className={bookingToolTabClass(bookingToolView === 'reservation')}
                  aria-current={bookingToolView === 'reservation' ? 'page' : undefined}
                  onClick={() => setBookingToolView('reservation')}
                >
                  Do reservation
                </button>
              </nav>
            </header>

            {!canManageBookings && (
              <p className="text-sm text-forest-600 bg-sand-50 border border-sand-200 p-3">
                Connect the admin API to view and manage reservations for this cottage.
              </p>
            )}

            {bookingToolView === 'calendar' && (
            <section
              id="admin-booking-calendar"
              className="admin-booking-calendar-panel"
              aria-labelledby="admin-booking-calendar-heading"
            >
              <h3 id="admin-booking-calendar-heading" className="admin-booking-calendar-panel__eyebrow">
                Booking calendar
              </h3>
              <p className="admin-booking-calendar-panel__lead">
                Nights blocked for this cottage match what guests see when booking online.
              </p>
              {!canManageBookings ? (
                <p className="admin-booking-calendar-panel__status">Calendar unavailable without admin API.</p>
              ) : loadingBookings ? (
                <p className="admin-booking-calendar-panel__status">Loading calendar…</p>
              ) : (
                <CottageBookingCalendar
                  bookings={bookings}
                  month={calendarMonth}
                  onPrevMonth={() => setCalendarMonth((m) => addMonths(m, -1))}
                  onNextMonth={() => setCalendarMonth((m) => addMonths(m, 1))}
                />
              )}
            </section>
            )}

            {bookingToolView === 'reservation' && (
            <section id="admin-do-reservation" className="admin-reservation-panel" aria-label="Do reservation">
            <form
              onSubmit={createReservation}
              className={`admin-reservation-panel__form admin-reservation-panel__form--only ${
                canManageBookings ? '' : 'opacity-50 pointer-events-none'
              }`}
            >
              <h4 id="admin-do-reservation-heading" className="admin-reservation-panel__section-title mb-0">
                New stay details
              </h4>
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="admin-reservation-panel__date-field">
                  {!reserveCheckIn && (
                    <span className="admin-reservation-panel__date-placeholder" aria-hidden>
                      Check-in
                    </span>
                  )}
                  <input
                    type="date"
                    required
                    aria-label="Check-in"
                    className={`admin-reservation-panel__input admin-reservation-panel__input--date${
                      reserveCheckIn ? ' admin-reservation-panel__input--date--filled' : ' admin-reservation-panel__input--date--empty'
                    }`}
                    value={reserveCheckIn}
                    min={isoDate(new Date())}
                    onChange={(e) => setReserveCheckIn(e.target.value)}
                  />
                </div>
                <div className="admin-reservation-panel__date-field">
                  {!reserveCheckOut && (
                    <span className="admin-reservation-panel__date-placeholder" aria-hidden>
                      Check-out
                    </span>
                  )}
                  <input
                    type="date"
                    required
                    aria-label="Check-out"
                    className={`admin-reservation-panel__input admin-reservation-panel__input--date${
                      reserveCheckOut ? ' admin-reservation-panel__input--date--filled' : ' admin-reservation-panel__input--date--empty'
                    }`}
                    value={reserveCheckOut}
                    min={reserveCheckIn || isoDate(new Date())}
                    onChange={(e) => setReserveCheckOut(e.target.value)}
                  />
                </div>
              </div>
              {reserveCheckIn && reserveCheckOut && (
                <p className="text-sm">
                  {checkingAvail && (
                    <span className="admin-reservation-panel__avail--pending">Checking availability…</span>
                  )}
                  {!checkingAvail && slotAvailable === true && (
                    <span className="admin-reservation-panel__avail--ok">Available for guests on the website.</span>
                  )}
                  {!checkingAvail && slotAvailable === false && (
                    <span className="admin-reservation-panel__avail--bad">
                      Overlaps an existing stay — confirm only if you intend to replace or adjust dates elsewhere.
                    </span>
                  )}
                </p>
              )}
              <input
                required
                aria-label="Guest name"
                placeholder="Guest name"
                autoComplete="name"
                className="admin-reservation-panel__input"
                value={reserveName}
                onChange={(e) => setReserveName(e.target.value)}
              />
              <input
                type="email"
                required
                aria-label="Email"
                placeholder="Email"
                autoComplete="email"
                className="admin-reservation-panel__input"
                value={reserveEmail}
                onChange={(e) => setReserveEmail(e.target.value)}
              />
              <input
                type="tel"
                aria-label="Phone"
                placeholder="Phone"
                autoComplete="tel"
                className="admin-reservation-panel__input"
                value={reservePhone}
                onChange={(e) => setReservePhone(e.target.value)}
              />
              <input
                type="number"
                min={1}
                max={selected.maxGuests}
                aria-label="Guests"
                placeholder={`Guests (max ${selected.maxGuests})`}
                className="admin-reservation-panel__input"
                value={reserveGuests}
                onChange={(e) => setReserveGuests(Number(e.target.value))}
              />
              <textarea
                rows={2}
                aria-label="Notes"
                placeholder="Notes"
                className="admin-reservation-panel__input"
                value={reserveNotes}
                onChange={(e) => setReserveNotes(e.target.value)}
              />
              <input
                aria-label="Customer ID number"
                placeholder="Customer ID number"
                className="admin-reservation-panel__input"
                value={reserveGuestId}
                onChange={(e) => setReserveGuestId(e.target.value)}
              />
              {imageKitUploadReady === false && (
                <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 px-3 py-2">
                  ID uploads need ImageKit on the API (`IMAGEKIT_PRIVATE_KEY`, `IMAGEKIT_URL_ENDPOINT`).
                </p>
              )}
              <label className="admin-reservation-panel__file-label">
                <span
                  className={
                    reserveIdDocumentName
                      ? 'admin-reservation-panel__file-label-text--chosen'
                      : 'admin-reservation-panel__file-label-text'
                  }
                >
                  {reserveIdUploading
                    ? 'Uploading to ImageKit…'
                    : reserveIdDocumentName || 'Upload customer ID (photo or PDF)'}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  className="admin-reservation-panel__file-input"
                  onChange={onGuestIdFileChange}
                  disabled={reserveIdUploading || imageKitUploadReady === false}
                />
              </label>
              {reserveIdDocument && reserveIdDocumentName && !reserveIdUploading && (
                <p className="text-xs text-forest-600">
                  Saved on ImageKit — will attach when you confirm the reservation.
                </p>
              )}
              {reserveIdDocumentName && (
                <button
                  type="button"
                  className="admin-reservation-panel__file-clear"
                  onClick={() => {
                    setReserveIdDocument('');
                    setReserveIdDocumentName('');
                  }}
                >
                  Remove uploaded ID
                </button>
              )}
              <label className="admin-reservation-panel__checkbox-label">
                <input type="checkbox" checked={reservePaid} onChange={(e) => setReservePaid(e.target.checked)} />
                Mark as paid
              </label>
              <button
                type="submit"
                className="admin-reservation-panel__submit relative z-10"
                disabled={creating || reserveIdUploading}
                aria-disabled={creating || reserveIdUploading}
              >
                {creating ? 'Saving…' : 'Confirm reservation'}
              </button>
            </form>
            </section>
            )}
          </div>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 bg-forest-950/50 flex items-center justify-center p-6 z-50">
          <div className="bg-white w-full max-w-lg p-8 max-h-[90vh] overflow-y-auto">
            <h3 className="font-display text-2xl mb-6">Edit {editing.name}</h3>
            <label className="block text-xs uppercase text-forest-600 mb-3">
              Name
              <input
                className="mt-1 w-full border px-3 py-2"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              />
            </label>
            <label className="block text-xs uppercase text-forest-600 mb-3">
              Tagline
              <input
                className="mt-1 w-full border px-3 py-2"
                value={editing.tagline || ''}
                onChange={(e) => setEditing({ ...editing, tagline: e.target.value })}
              />
            </label>
            <label className="block text-xs uppercase text-forest-600 mb-3">
              Price per night (INR)
              <input
                type="number"
                className="mt-1 w-full border px-3 py-2"
                value={editing.pricePerNight}
                onChange={(e) => setEditing({ ...editing, pricePerNight: Number(e.target.value) })}
              />
            </label>
            <label className="block text-xs uppercase text-forest-600 mb-3">
              Short description
              <textarea
                rows={3}
                className="mt-1 w-full border px-3 py-2"
                value={editing.description || ''}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              />
            </label>
            <label className="block text-xs uppercase text-forest-600 mb-3">
              Hero image URL
              <input
                className="mt-1 w-full border px-3 py-2 text-sm"
                value={editing.heroImage || ''}
                onChange={(e) => setEditing({ ...editing, heroImage: e.target.value })}
                placeholder="https://ik.imagekit.io/…"
              />
            </label>
            <label className="block text-xs uppercase text-forest-600 mb-3">
              {heroUploading ? 'Uploading to ImageKit…' : 'Upload hero image (ImageKit)'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="mt-1 w-full border px-3 py-2 text-sm"
                disabled={heroUploading}
                onChange={onHeroImageFileChange}
              />
            </label>
            {editing.heroImage && (
              <img src={editing.heroImage} alt="" className="w-full h-32 object-cover mb-6 border border-sand-200" />
            )}
            <div className="flex gap-3">
              <button type="button" className="btn-primary" disabled={saving || heroUploading} onClick={saveCottage}>
                {saving ? 'Saving…' : 'Save'}
              </button>
              <button type="button" className="btn-outline" onClick={() => setEditing(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}