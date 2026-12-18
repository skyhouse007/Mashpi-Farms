const KEY = 'mashpi_guest_token';
const USER_KEY = 'mashpi_guest_user';

export type GuestUser = { id: string; name: string; email: string; role: string };

export function getGuestToken(): string | null {
  return localStorage.getItem(KEY);
}

export function setGuestSession(token: string, user: GuestUser) {
  localStorage.setItem(KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event('mashpi-guest-auth'));
}

export function getGuestUser(): GuestUser | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as GuestUser;
  } catch {
    return null;
  }
}

export function clearGuestSession() {
  localStorage.removeItem(KEY);
  localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event('mashpi-guest-auth'));
}