/** Bump when replacing the home hero encode on ImageKit (busts long-lived browser/CDN cache). */
export const HOME_HERO_VIDEO_CACHE_VERSION = '4696';

const HERO_FRESH_PATH = /^\/hero\/hero-fresh(?:-web)?\.(?:mov|mp4)$/i;

/** Canonical home hero path; always includes a cache-bust query when using hero-fresh.* */
export function resolveHomeHeroVideoPath(stored?: string | null): string {
  const raw = (stored?.trim() || '/hero/hero-fresh.mov').split('?')[0] ?? '/hero/hero-fresh.mov';
  if (!HERO_FRESH_PATH.test(raw)) return stored?.trim() || '/hero/hero-fresh.mov';
  return `/hero/hero-fresh.mov?v=${HOME_HERO_VIDEO_CACHE_VERSION}`;
}