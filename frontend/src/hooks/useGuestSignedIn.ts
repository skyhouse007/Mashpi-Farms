import { useSyncExternalStore } from 'react';
import { getGuestToken } from '../guestAuth';

function subscribeLegacyGuestAuth(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === 'mashpi_guest_token' || e.key === 'mashpi_guest_user') onChange();
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener('mashpi-guest-auth', onChange);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener('mashpi-guest-auth', onChange);
  };
}

function getLegacySignedIn() {
  return Boolean(getGuestToken());
}

/** Legacy Mashpi guest JWT session (when Clerk is off). */
export function useLegacyGuestSignedIn(): boolean {
  return useSyncExternalStore(subscribeLegacyGuestAuth, getLegacySignedIn, () => false);
}