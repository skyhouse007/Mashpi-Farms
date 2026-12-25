const PRODUCTION_API = 'https://mashpi.onrender.com/api';

function isLoopbackHost(hostname: string): boolean {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
}

function isLoopbackApiUrl(url: string): boolean {
  try {
    return isLoopbackHost(new URL(url).hostname);
  } catch {
    return false;
  }
}

function onLocalDevSite(): boolean {
  if (typeof window === 'undefined') return false;
  return isLoopbackHost(window.location.hostname);
}

/** API base URL (no trailing slash on host path — includes `/api`). */
export function getApiBaseUrl(): string {
  const fromEnv = import.meta.env.VITE_API_URL?.trim()?.replace(/\/$/, '');

  // Local Vite dev: same-origin `/api` proxy avoids CORS and flaky direct :5000 calls.
  if (onLocalDevSite() && (!fromEnv || isLoopbackApiUrl(fromEnv))) {
    return '/api';
  }

  if (fromEnv && !(import.meta.env.PROD && !onLocalDevSite() && isLoopbackApiUrl(fromEnv))) {
    return fromEnv;
  }

  if (import.meta.env.PROD && !onLocalDevSite()) {
    return PRODUCTION_API;
  }

  return fromEnv || '/api';
}

export function isUsingProductionApiFallback(): boolean {
  const fromEnv = import.meta.env.VITE_API_URL?.trim();
  if (!fromEnv) return getApiBaseUrl() === PRODUCTION_API;
  return import.meta.env.PROD && !onLocalDevSite() && isLoopbackApiUrl(fromEnv);
}