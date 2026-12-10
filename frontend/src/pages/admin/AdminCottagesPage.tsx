import { useCallback, useEffect, useMemo, useState } from 'react';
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
  to.setMonth(to.getMonth() + 4);
  return { from: isoDate(from), to: isoDate(to) };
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

  const range = useMemo(() => defaultRange(), []);

  const [reserveCheckIn, setReserveCheckIn] = useState('');
  const [reserveCheckOut, setReserveCheckOut] = useState('');
  const [reserveName, setReserveName] = useState('');
  const [reserveEmail, setReserveEmail] = useState('');
  const [reservePhone, setReservePhone] = useState('');
  const [reserveGuests, setReserveGuests] = useState(2);
  const [reserveNotes, setReserveNotes] = useState('');
  const [reservePaid, setReservePaid] = useState(false);
  const [checkingAvail, setCheckingAvail] = useState(false);
  const [slotAvailable, setSlotAvailable] = useState<boolean | null>(null);
  const [creating, setCreating] = useState(false);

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
        try {
          const publicList = await api.getCottages();
          if (publicList.length) {
            setCottages(publicList);
            setCottageSource('public');
            setSelectedId((id) => id ?? publicList[0]?._id ?? null);
            setLoadHint(
              'Could not use the admin API. Sign in at /admin, or set ADMIN_SKIP_AUTH=true in backend/.env and restart the API. Showing read-only cottage list.'
            );
            setError(adminErr instanceof Error ? adminErr.message : 'Admin API unavailable');
            return;
          }
        } catch {
          /* fall through */
        }

        setCottages(COTTAGES_FALLBACK);
        setCottageSource('fallback');
        setSelectedId((id) => id ?? COTTAGES_FALLBACK[0]?._id ?? null);
        setLoadHint(
          'API offline — showing demo cottages only. Start backend (npm run dev), set ADMIN_SKIP_AUTH=true in backend/.env, then npm run seed.'
        );
        setError(adminErr instanceof Error ? adminErr.message : 'Could not load cottages');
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
      const list = await api.adminCottageBookings(token, cottageId, range.from, range.to);
      setBookings(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load bookings');
      setBookings([]);
    } finally {
      setLoadingBookings(false);
    }
  }, [token, range.from, range.to]);

  useEffect(() => {
    if (!selectedId || !canManageBookings) {
      setBookings([]);
      return;
    }
    loadBookings(selectedId);
  }, [selectedId, loadBookings, canManageBookings]);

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

  async function createReservation(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setCreating(true);
    setError('');
    try {
      await api.adminCreateBooking(token, {
        cottageId: selected._id,
        guestName: reserveName.trim(),
        guestEmail: reserveEmail.trim(),
        guestPhone: reservePhone.trim() || undefined,
        checkInDate: reserveCheckIn,
        checkOutDate: reserveCheckOut,
        guests: reserveGuests,
        specialRequests: reserveNotes.trim() || undefined,
        status: 'confirmed',
        paymentStatus: reservePaid ? 'paid' : 'unpaid',
      });
      setMessage(`Reserved ${selected.name} for ${formatStayRange(reserveCheckIn, reserveCheckOut)}.`);
      setReserveCheckIn('');
      setReserveCheckOut('');
      setReserveName('');
      setReserveEmail('');
      setReservePhone('');
      setReserveNotes('');
      setSlotAvailable(null);
      await loadBookings(selected._id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create booking');
    } finally {
      setCreating(false);
    }
  }

  async function cancelBooking(bookingId: string) {
    if (!selected || !window.confirm('Cancel this booking and free these dates?')) return;
    setError('');
    try {
      await api.adminUpdateBooking(token, bookingId, { status: 'cancelled' });
      setMessage('Booking cancelled — dates are available again.');
      await loadBookings(selected._id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cancel failed');
    }
  }

  return (
    <div>
      <h1 className="font-display text-3xl sm:text-4xl text-forest-950 mb-2">Cottages &amp; availability</h1>
      <p className="text-sm text-forest-600 mb-6 max-w-2xl">
        Select a cottage to see reserved dates and block or book a stay. Guest bookings use the same calendar — overlapping
        dates show as unavailable on the website.
      </p>

      {message && <p className="text-sm text-forest-700 mb-3">{message}</p>}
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
                  <div className="px-4 pb-4">
                    <button
                      type="button"
                      className="text-xs uppercase tracking-wide text-forest-800 border-b border-gold-400"
                      onClick={() => setEditing({ ...c })}
                    >
                      Edit basics
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          )}
        </div>

        {selected && !loadingCottages && (
          <div className="bg-white border border-sand-200 p-5 sm:p-6 space-y-6 min-w-0">
            <h2 className="font-display text-2xl text-forest-950">{cottageDisplayName(selected)}</h2>
            <p className="text-sm text-forest-600">
              Showing confirmed and pending stays through{' '}
              {new Date(range.to).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}.
            </p>

            {!canManageBookings && (
              <p className="text-sm text-forest-600 bg-sand-50 border border-sand-200 p-3">
                Connect the admin API to view and manage reservations for this cottage.
              </p>
            )}

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-forest-600 mb-3">Reserved dates</h3>
              {!canManageBookings ? (
                <p className="text-sm text-forest-500">—</p>
              ) : loadingBookings ? (
                <p className="text-sm text-forest-500">Loading…</p>
              ) : bookings.length === 0 ? (
                <p className="text-sm text-forest-600">No bookings in this window — all dates are open unless guests book online.</p>
              ) : (
                <ul className="space-y-2 text-sm max-h-56 overflow-y-auto">
                  {bookings.map((b) => (
                    <li key={b._id} className="flex flex-wrap items-start justify-between gap-2 border border-sand-100 p-3">
                      <div>
                        <p className="font-medium text-forest-900">{formatStayRange(b.checkInDate, b.checkOutDate)}</p>
                        <p className="text-forest-700">{b.guestName}</p>
                        <p className="text-xs text-forest-500">
                          {b.guestEmail} · {b.guests} guests · {b.status} · {b.paymentStatus}
                          {b.confirmationCode && ` · ${b.confirmationCode}`}
                        </p>
                      </div>
                      <button
                        type="button"
                        className="text-xs uppercase tracking-wide text-red-700 hover:underline"
                        onClick={() => cancelBooking(b._id)}
                      >
                        Cancel
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <form
              onSubmit={createReservation}
              className={`border-t border-sand-200 pt-6 space-y-4 ${canManageBookings ? '' : 'opacity-50 pointer-events-none'}`}
            >
              <h3 className="text-xs font-semibold uppercase tracking-widest text-forest-600">Reserve dates</h3>
              <div className="grid sm:grid-cols-2 gap-3">
                <label className="block text-xs uppercase text-forest-600">
                  Check-in
                  <input
                    type="date"
                    required
                    className="mt-1 w-full border border-sand-200 px-3 py-2 text-sm"
                    value={reserveCheckIn}
                    min={isoDate(new Date())}
                    onChange={(e) => setReserveCheckIn(e.target.value)}
                  />
                </label>
                <label className="block text-xs uppercase text-forest-600">
                  Check-out
                  <input
                    type="date"
                    required
                    className="mt-1 w-full border border-sand-200 px-3 py-2 text-sm"
                    value={reserveCheckOut}
                    min={reserveCheckIn || isoDate(new Date())}
                    onChange={(e) => setReserveCheckOut(e.target.value)}
                  />
                </label>
              </div>
              {reserveCheckIn && reserveCheckOut && (
                <p className="text-sm">
                  {checkingAvail && <span className="text-forest-500">Checking availability…</span>}
                  {!checkingAvail && slotAvailable === true && (
                    <span className="text-green-800 font-medium">Available for guests on the website.</span>
                  )}
                  {!checkingAvail && slotAvailable === false && (
                    <span className="text-red-700 font-medium">Not available — overlaps an existing booking.</span>
                  )}
                </p>
              )}
              <label className="block text-xs uppercase text-forest-600">
                Guest name
                <input
                  required
                  className="mt-1 w-full border border-sand-200 px-3 py-2 text-sm"
                  value={reserveName}
                  onChange={(e) => setReserveName(e.target.value)}
                />
              </label>
              <label className="block text-xs uppercase text-forest-600">
                Email
                <input
                  type="email"
                  required
                  className="mt-1 w-full border border-sand-200 px-3 py-2 text-sm"
                  value={reserveEmail}
                  onChange={(e) => setReserveEmail(e.target.value)}
                />
              </label>
              <label className="block text-xs uppercase text-forest-600">
                Phone
                <input
                  type="tel"
                  className="mt-1 w-full border border-sand-200 px-3 py-2 text-sm"
                  value={reservePhone}
                  onChange={(e) => setReservePhone(e.target.value)}
                />
              </label>
              <label className="block text-xs uppercase text-forest-600">
                Guests
                <input
                  type="number"
                  min={1}
                  max={selected.maxGuests}
                  className="mt-1 w-full border border-sand-200 px-3 py-2 text-sm"
                  value={reserveGuests}
                  onChange={(e) => setReserveGuests(Number(e.target.value))}
                />
              </label>
              <label className="block text-xs uppercase text-forest-600">
                Notes
                <textarea
                  rows={2}
                  className="mt-1 w-full border border-sand-200 px-3 py-2 text-sm"
                  value={reserveNotes}
                  onChange={(e) => setReserveNotes(e.target.value)}
                />
              </label>
              <label className="flex items-center gap-2 text-sm text-forest-700">
                <input type="checkbox" checked={reservePaid} onChange={(e) => setReservePaid(e.target.checked)} />
                Mark as paid
              </label>
              <button
                type="submit"
                className="btn-primary"
                disabled={creating || slotAvailable === false}
              >
                {creating ? 'Saving…' : 'Confirm reservation'}
              </button>
            </form>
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
            <label className="block text-xs uppercase text-forest-600 mb-6">
              Short description
              <textarea
                rows={3}
                className="mt-1 w-full border px-3 py-2"
                value={editing.description || ''}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              />
            </label>
            <div className="flex gap-3">
              <button type="button" className="btn-primary" disabled={saving} onClick={saveCottage}>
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