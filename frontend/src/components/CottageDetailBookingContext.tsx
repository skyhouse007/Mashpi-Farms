import { createContext, useContext, type ReactNode } from 'react';
import type { Cottage } from '../types';
import {
  useCottageDetailBooking,
  type CottageDetailBookingState,
} from '../hooks/useCottageDetailBooking';

const CottageDetailBookingContext = createContext<CottageDetailBookingState | null>(null);

export function CottageDetailBookingProvider({
  cottage,
  children,
}: {
  cottage: Cottage;
  children: ReactNode;
}) {
  const value = useCottageDetailBooking(cottage);
  return <CottageDetailBookingContext.Provider value={value}>{children}</CottageDetailBookingContext.Provider>;
}

export function useCottageDetailBookingContext(): CottageDetailBookingState {
  const ctx = useContext(CottageDetailBookingContext);
  if (!ctx) {
    throw new Error('useCottageDetailBookingContext must be used within CottageDetailBookingProvider');
  }
  return ctx;
}