const KEY = 'mashpi_admin_token';

/** Decode JWT `exp` without verifying the signature (client-side session hint only). */
export function isAdminTokenExpired(token: string): boolean {
  try {
    const segment = token.split('.')[1];
    if (!segment) return true;
    const json = atob(segment.replace(/-/g, '+').replace(/_/g, '/'));
    const payload = JSON.parse(json) as { exp?: number };
    if (typeof payload.exp !== 'number') return false;
    return payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

export function getToken(): string | null {
  const token = localStorage.getItem(KEY);
  if (!token) return null;
  if (isAdminTokenExpired(token)) {
    localStorage.removeItem(KEY);
    return null;
  }
  return token;
}

export function setToken(token: string) {
  localStorage.setItem(KEY, token);
}

export function clearToken() {
  localStorage.removeItem(KEY);
}