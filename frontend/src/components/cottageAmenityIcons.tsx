import type { ReactNode } from 'react';
import { COTTAGE_AMENITIES } from '../data/cottagesFallback';

export type AmenityLabel = (typeof COTTAGE_AMENITIES)[number];

export const COTTAGE_AMENITY_ICONS: Record<AmenityLabel, ReactNode> = {
  'Farm animal tour': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 10a2 2 0 100-4 2 2 0 000 4zm8 0a2 2 0 100-4 2 2 0 000 4zm-10 6c0-2.2 2.7-4 6-4s6 1.8 6 4M4 9c.5-2 2-3 4-3M20 9c-.5-2-2-3-4-3"
      />
    </svg>
  ),
  'Swimming pool': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 9c1.5-2 4-2 6 0s4.5 2 6 0M4 14c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0"
      />
      <circle cx="12" cy="6" r="2" />
    </svg>
  ),
  '5 acres farm tour': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 18V6l8-3 8 3v12l-8 3-8-3z" />
      <path strokeLinecap="round" d="M12 3v18M4 6l8 3 8-3" />
    </svg>
  ),
  'Walking trails': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 4a1.5 1.5 0 110 3 1.5 1.5 0 010-3zm-1 6.5l-2 9.5 2.5 1 1.5-6 2 6 2.5-1.5-2-9.5h-4z"
      />
    </svg>
  ),
  Bonfire: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 3c0 4-4 5-4 10a4 4 0 008 0c0-5-4-6-4-10zm0 17v-1"
      />
    </svg>
  ),
};