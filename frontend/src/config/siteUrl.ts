/** Canonical public site (production). Override with VITE_SITE_URL at build time. */
export const PRODUCTION_SITE_ORIGIN = 'https://www.mashpifarms.com';

export function getConfiguredSiteOrigin(): string {
  const fromEnv = import.meta.env.VITE_SITE_URL?.trim()?.replace(/\/$/, '');
  return fromEnv || PRODUCTION_SITE_ORIGIN;
}

/** Prefer the live browser origin; fall back to configured production URL (SSR/build). */
export function getSiteOrigin(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return getConfiguredSiteOrigin();
}

export function isMashpiProductionHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  return h === 'mashpifarms.com' || h === 'www.mashpifarms.com';
}

export function absoluteSiteUrl(pathname = '/'): string {
  const path = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${getSiteOrigin()}${path}`;
}