import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useAuth, useUser } from '@clerk/react';
import { api } from '../api';
import { isClerkEnabled } from '../config/clerk';
import { getGuestToken, getGuestUser } from '../guestAuth';
import { useLegacyGuestSignedIn } from '../hooks/useGuestSignedIn';
import {
  getCottageBySlug,
  normalizeCottage,
  formatCottagePriceInr,
} from '../data/cottagesFallback';
import { peekBookIntent, saveBookIntent } from '../lib/bookIntent';
import { addMyBookingRef } from '../lib/myBookingRefs';
import { RequestToBookSummary } from '../components/RequestToBookSummary';
import type { Cottage } from '../types';

function nightsBetween(a: string, b: string) {
  const d0 = new Date(`${a}T12:00:00`);
  const d1 = new Date(`${b}T12:00:00`);
  return Math.max(0, Math.round((d1.getTime() - d0.getTime()) / 86400000));
}

function BackIcon() {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden className="h-4 w-4">
      <path d="M20 6L10 16l10 10" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function RequestToBookFlow({
  cottage,
  checkIn,
  checkOut,
  guests,
  guestSignedIn,
  profileName,
  profileEmail,
}: {
  cottage: Cottage;
  checkIn: string;
  checkOut: string;
  guests: number;
  guestSignedIn: boolean;
  profileName?: string;
  profileEmail?: string;
}) {
  const navigate = useNavigate();
  const nights = nightsBetween(checkIn, checkOut);
  const stayTotal = cottage.pricePerNight * (nights > 0 ? nights : 1);
  const compareAt = Math.round(stayTotal * 1.11);

  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(() => (guestSignedIn ? 2 : 1));
  const [availabilityError, setAvailabilityError] = useState('');
  const [checking, setChecking] = useState(true);

  const [name, setName] = useState(profileName ?? '');
  const [email, setEmail] = useState(profileEmail ?? '');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmationCode, setConfirmationCode] = useState('');

  useEffect(() => {
    if (profileName) setName(profileName);
    if (profileEmail) setEmail(profileEmail);
  }, [profileName, profileEmail]);

  useEffect(() => {
    if (guestSignedIn && activeStep === 1) setActiveStep(2);
  }, [guestSignedIn, activeStep]);

  useEffect(() => {
    let cancelled = false;
    setChecking(true);
    setAvailabilityError('');
    api
      .checkAvailability(cottage.slug, checkIn, checkOut)
      .then((r) => {
        if (cancelled) return;
        if (!r.available) {
          setAvailabilityError('This cottage is not available for those dates. Change dates on the listing and try again.');
        }
      })
      .catch(() => {
        /* offline fallback — allow request */
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, [cottage.slug, checkIn, checkOut]);

  const loginRedirect = `/login?redirect=${encodeURIComponent(`/cottages/${cottage.slug}/book`)}`;

  const onContinueAuth = () => {
    saveBookIntent({ slug: cottage.slug, checkIn, checkOut, guests });
    navigate(loginRedirect);
  };

  const onContinuePayment = () => setActiveStep(3);

  async function onSubmitRequest(e: React.FormEvent) {
    e.preventDefault();
    if (!guestSignedIn) {
      onContinueAuth();
      return;
    }
    if (!acceptedTerms) {
      setSubmitError('Please accept the terms and conditions to continue.');
      return;
    }
    if (nights < 1) {
      setSubmitError('Check-out must be after check-in.');
      return;
    }
    setSubmitError('');
    setSubmitting(true);
    try {
      const booking = await api.createBooking(
        {
          cottageSlug: cottage.slug,
          guestName: name,
          guestEmail: email,
          guestPhone: phone,
          checkInDate: checkIn,
          checkOutDate: checkOut,
          checkInTime: cottage.checkInTime || '14:00',
          checkOutTime: cottage.checkOutTime || '11:00',
          guests,
          specialRequests: notes.trim() || undefined,
        },
        getGuestToken(),
      );
      addMyBookingRef(booking.confirmationCode);
      setConfirmationCode(booking.confirmationCode || '');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmationCode) {
    return (
      <div className="request-to-book-page">
        <div className="request-to-book-page__success">
          <h1 className="request-to-book-page__title">Request sent</h1>
          <p className="request-to-book-page__lead">
            Thank you — the Mashpi team will call you shortly to confirm your stay.
          </p>
          <p className="request-to-book-page__ref">
            Reference: <span className="font-mono">{confirmationCode}</span>
          </p>
          <Link to="/account" className="request-to-book-page__continue">
            View in my account
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="request-to-book-page">
      <div className="request-to-book-page__toolbar">
        <Link to={`/cottages/${cottage.slug}`} className="request-to-book-page__back" aria-label="Back to listing">
          <BackIcon />
        </Link>
        <h1 className="request-to-book-page__title">Request to book</h1>
      </div>

      {checking ? <p className="request-to-book-page__status">Checking availability…</p> : null}
      {availabilityError ? <p className="request-to-book-page__error">{availabilityError}</p> : null}

      <div className="request-to-book-layout">
        <div className="request-to-book-steps">
          <section
            className={`request-to-book-step${activeStep === 1 ? ' request-to-book-step--active' : ''}${guestSignedIn ? ' request-to-book-step--done' : ''}`}
          >
            <div className="request-to-book-step__head">
              <span className="request-to-book-step__label">1. Log in or sign up</span>
              {!guestSignedIn ? (
                <button type="button" className="request-to-book-step__continue" onClick={onContinueAuth}>
                  Continue
                </button>
              ) : (
                <span className="request-to-book-step__done-badge">Done</span>
              )}
            </div>
          </section>

          <section
            className={`request-to-book-step${activeStep === 2 ? ' request-to-book-step--active' : ''}${activeStep > 2 ? ' request-to-book-step--done' : ''}`}
          >
            <div className="request-to-book-step__head">
              <span className="request-to-book-step__label">2. Add a payment method</span>
              {activeStep === 2 ? (
                <button
                  type="button"
                  className="request-to-book-step__continue"
                  onClick={onContinuePayment}
                  disabled={!guestSignedIn || Boolean(availabilityError)}
                >
                  Continue
                </button>
              ) : null}
            </div>
            {activeStep === 2 ? (
              <p className="request-to-book-step__hint">
                No payment due now — pay at the farm when you arrive ({formatCottagePriceInr(stayTotal)} inclusive of
                taxes).
              </p>
            ) : null}
          </section>

          <section className={`request-to-book-step${activeStep === 3 ? ' request-to-book-step--active' : ''}`}>
            <div className="request-to-book-step__head">
              <span className="request-to-book-step__label">3. Review your request</span>
            </div>
            {activeStep === 3 ? (
              <form className="request-to-book-step__form" onSubmit={onSubmitRequest}>
                <label className="request-to-book-field">
                  <span className="sr-only">Full name</span>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="request-to-book-field__input"
                    placeholder="First and last name"
                    autoComplete="name"
                  />
                </label>
                <label className="request-to-book-field">
                  <span className="sr-only">Email</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="request-to-book-field__input"
                    placeholder="Email address"
                    autoComplete="email"
                  />
                </label>
                <label className="request-to-book-field">
                  <span className="sr-only">Phone</span>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="request-to-book-field__input"
                    placeholder="Phone number"
                    autoComplete="tel"
                  />
                </label>
                <label className="request-to-book-field">
                  <span className="sr-only">Message</span>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="request-to-book-field__input request-to-book-field__input--area"
                    placeholder="Special requests (optional)"
                  />
                </label>
                <label className="request-to-book-terms">
                  <input type="checkbox" checked={acceptedTerms} onChange={(e) => setAcceptedTerms(e.target.checked)} />
                  <span>
                    I agree to the{' '}
                    <Link to="/cancellation-refund" className="request-to-book-summary__link">
                      terms &amp; cancellation policy
                    </Link>
                  </span>
                </label>
                {submitError ? <p className="request-to-book-page__error">{submitError}</p> : null}
                <button
                  type="submit"
                  className="request-to-book-step__submit"
                  disabled={submitting || Boolean(availabilityError)}
                >
                  {submitting ? 'Sending request…' : 'Request to book'}
                </button>
              </form>
            ) : null}
          </section>
        </div>

        <RequestToBookSummary
          cottage={cottage}
          checkIn={checkIn}
          checkOut={checkOut}
          guests={guests}
          nights={nights > 0 ? nights : 1}
          stayTotal={stayTotal}
          compareAt={compareAt}
        />
      </div>
    </div>
  );
}

function RequestToBookPageClerk() {
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  return (
    <RequestToBookPageInner
      guestSignedIn={Boolean(isSignedIn)}
      profileName={user?.fullName?.trim() || undefined}
      profileEmail={user?.primaryEmailAddress?.emailAddress || undefined}
    />
  );
}

function RequestToBookPageLegacy() {
  const guestSignedIn = useLegacyGuestSignedIn();
  const guest = getGuestUser();
  return (
    <RequestToBookPageInner
      guestSignedIn={guestSignedIn}
      profileName={guest?.name}
      profileEmail={guest?.email}
    />
  );
}

function RequestToBookPageInner({
  guestSignedIn,
  profileName,
  profileEmail,
}: {
  guestSignedIn: boolean;
  profileName?: string;
  profileEmail?: string;
}) {
  const { slug } = useParams<{ slug: string }>();
  const intent = useMemo(() => peekBookIntent(), []);
  const [cottage, setCottage] = useState<Cottage | null>(() => (slug ? getCottageBySlug(slug) ?? null : null));

  useEffect(() => {
    if (!slug) return;
    api
      .getCottage(slug)
      .then((c) => setCottage(normalizeCottage(c)))
      .catch(() => {
        const fallback = getCottageBySlug(slug);
        if (fallback) setCottage(fallback);
      });
  }, [slug]);

  const validIntent = intent && intent.slug === slug ? intent : null;
  const checkIn = validIntent?.checkIn ?? '';
  const checkOut = validIntent?.checkOut ?? '';
  const guests = validIntent?.guests != null && validIntent.guests > 0 ? validIntent.guests : 1;

  if (!slug || !cottage) {
    return <div className="request-to-book-page section-pad text-center">Loading…</div>;
  }

  if (!validIntent || !checkIn || !checkOut) {
    return <Navigate to={`/cottages/${slug}`} replace />;
  }

  if (nightsBetween(checkIn, checkOut) < 1) {
    return <Navigate to={`/cottages/${slug}`} replace />;
  }

  return (
    <RequestToBookFlow
      cottage={cottage}
      checkIn={checkIn}
      checkOut={checkOut}
      guests={Math.min(guests, cottage.maxGuests)}
      guestSignedIn={guestSignedIn}
      profileName={profileName}
      profileEmail={profileEmail}
    />
  );
}

export function RequestToBookPage() {
  if (isClerkEnabled()) return <RequestToBookPageClerk />;
  return <RequestToBookPageLegacy />;
}