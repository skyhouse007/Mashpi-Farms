import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Cottage } from '../types';
import { cottageTaxesPerNight, formatCottagePriceInr } from '../data/cottagesFallback';
import { saveBookIntent } from '../lib/bookIntent';

export type MobileBookingSheet = null | 'price' | 'dates';
export type MobileDatesSubview = 'overview' | 'calendar';

function nightsBetween(a: string, b: string) {
  const d0 = new Date(`${a}T12:00:00`);
  const d1 = new Date(`${b}T12:00:00`);
  return Math.max(0, Math.round((d1.getTime() - d0.getTime()) / 86400000));
}

function defaultCheckIn() {
  return new Date().toISOString().slice(0, 10);
}

function defaultCheckOut() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function formatBookingDateRangeShort(checkIn: string, checkOut: string): string {
  if (!checkIn || !checkOut) return '';
  const start = new Date(`${checkIn}T12:00:00`);
  const end = new Date(`${checkOut}T12:00:00`);
  const day = (d: Date) => d.getDate();
  const month = (d: Date) => d.toLocaleDateString('en-GB', { month: 'short' });

  if (start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()) {
    return `${day(start)}–${day(end)} ${month(end)}`;
  }
  return `${day(start)} ${month(start)} – ${day(end)} ${month(end)}`;
}

export function formatBookingDateRangeLong(checkIn: string, checkOut: string): string {
  if (!checkIn) return '';
  const fmt = (iso: string) => {
    const d = new Date(`${iso}T12:00:00`);
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  };
  if (!checkOut) return fmt(checkIn);
  return `${fmt(checkIn)} - ${fmt(checkOut)}`;
}

export function useCottageDetailBooking(cottage: Cottage) {
  const navigate = useNavigate();
  const today = defaultCheckIn();
  const [checkIn, setCheckIn] = useState(defaultCheckIn);
  const [checkOut, setCheckOut] = useState(defaultCheckOut);
  const [guests, setGuests] = useState(1);
  const [mobileSheet, setMobileSheet] = useState<MobileBookingSheet>(null);
  const [mobileDatesSubview, setMobileDatesSubview] = useState<MobileDatesSubview>('overview');
  const [draftCheckIn, setDraftCheckIn] = useState(checkIn);
  const [draftCheckOut, setDraftCheckOut] = useState(checkOut);

  useEffect(() => {
    if (mobileSheet !== 'dates') return;
    setDraftCheckIn(checkIn);
    setDraftCheckOut(checkOut);
  }, [mobileSheet, checkIn, checkOut]);

  useEffect(() => {
    if (mobileSheet === null) return;
    const scrollRoot =
      document.querySelector<HTMLElement>('.site-main') ?? document.querySelector<HTMLElement>('#root');
    if (!scrollRoot) return;

    const prevOverflow = scrollRoot.style.overflow;
    const prevTouchAction = scrollRoot.style.touchAction;
    scrollRoot.style.overflow = 'hidden';
    scrollRoot.style.touchAction = 'none';

    return () => {
      scrollRoot.style.overflow = prevOverflow;
      scrollRoot.style.touchAction = prevTouchAction;
    };
  }, [mobileSheet]);

  const nights = useMemo(
    () => (checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0),
    [checkIn, checkOut],
  );
  const draftNights = useMemo(
    () => (draftCheckIn && draftCheckOut ? nightsBetween(draftCheckIn, draftCheckOut) : 0),
    [draftCheckIn, draftCheckOut],
  );

  const nightCount = nights > 0 ? nights : 1;
  const draftNightCount = draftNights > 0 ? draftNights : nightCount;
  const displayNightCount = mobileSheet === 'dates' ? draftNightCount : nightCount;

  /** Nightly rate and stay totals are tax-inclusive (no GST added on top at checkout). */
  const roomTotal = cottage.pricePerNight * nightCount;
  const draftRoomTotal = cottage.pricePerNight * (draftNights > 0 ? draftNights : nightCount);
  const gstTotal = cottageTaxesPerNight(cottage.pricePerNight) * nightCount;
  const draftGstTotal = cottageTaxesPerNight(cottage.pricePerNight) * (draftNights > 0 ? draftNights : nightCount);

  const compareAt = Math.round(roomTotal * 1.11);
  const totalWithGst = roomTotal;
  const displayTotalWithGst = mobileSheet === 'dates' ? draftRoomTotal : roomTotal;

  const canReserve = nights >= 1;
  const canSaveDraftDates = draftNights >= 1;
  const dateRangeLabel = formatBookingDateRangeShort(checkIn, checkOut);
  const draftDateRangeLabel = formatBookingDateRangeShort(draftCheckIn, draftCheckOut);

  const openMobilePriceSheet = useCallback(() => {
    setMobileSheet('price');
  }, []);

  const openMobileDateSheet = useCallback((subview: MobileDatesSubview = 'overview') => {
    setDraftCheckIn(checkIn);
    setDraftCheckOut(checkOut);
    setMobileDatesSubview(subview);
    setMobileSheet('dates');
  }, [checkIn, checkOut]);

  const showMobileDateCalendar = useCallback(() => {
    setDraftCheckIn((prevIn) => prevIn || checkIn);
    setDraftCheckOut((prevOut) => prevOut || checkOut);
    setMobileDatesSubview('calendar');
    setMobileSheet('dates');
  }, [checkIn, checkOut]);

  const showMobileDatesOverview = useCallback(() => {
    setMobileDatesSubview('overview');
  }, []);

  const closeMobileSheet = useCallback(() => {
    setMobileSheet(null);
    setMobileDatesSubview('overview');
  }, []);

  const clearDraftDates = useCallback(() => {
    setDraftCheckIn('');
    setDraftCheckOut('');
  }, []);

  const commitDraftDates = () => {
    if (!canSaveDraftDates) return;
    setCheckIn(draftCheckIn);
    setCheckOut(draftCheckOut);
    setMobileSheet(null);
    setMobileDatesSubview('overview');
  };

  const reserve = () => {
    if (nights < 1) return;
    saveBookIntent({ slug: cottage.slug, checkIn, checkOut, guests });
    navigate(`/cottages/${encodeURIComponent(cottage.slug)}/book`);
  };

  return {
    cottage,
    today,
    checkIn,
    setCheckIn,
    checkOut,
    setCheckOut,
    guests,
    setGuests,
    nights,
    nightCount,
    displayNightCount,
    roomTotal,
    gstTotal,
    totalWithGst,
    displayTotalWithGst,
    compareAt,
    canReserve,
    canSaveDraftDates,
    dateRangeLabel,
    draftDateRangeLabel,
    mobileSheet,
    mobileDatesSubview,
    draftCheckIn,
    draftCheckOut,
    setDraftCheckIn,
    setDraftCheckOut,
    draftNights,
    draftNightCount,
    draftRoomTotal,
    draftGstTotal,
    openMobilePriceSheet,
    openMobileDateSheet,
    showMobileDateCalendar,
    showMobileDatesOverview,
    closeMobileSheet,
    clearDraftDates,
    commitDraftDates,
    reserve,
    formatCottagePriceInr,
  };
}

export type CottageDetailBookingState = ReturnType<typeof useCottageDetailBooking>;