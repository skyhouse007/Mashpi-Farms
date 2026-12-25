import { isClerkEnabled } from './clerk';
import { isUsingProductionApiFallback } from './apiBase';
import { isMashpiProductionHost, PRODUCTION_SITE_ORIGIN } from './siteUrl';

/** One-time console hints when a production build is missing Vite env vars. */
export function logProductionDeployHints(): void {
  if (!import.meta.env.PROD || typeof window === 'undefined') return;

  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1') return;

  if (isUsingProductionApiFallback()) {
    console.warn(
      `[Mashpi] VITE_API_URL points at localhost (or is unset) on a live site — using https://mashpi.onrender.com/api. Set VITE_API_URL=https://mashpi.onrender.com/api on your host (${PRODUCTION_SITE_ORIGIN}) and redeploy.`
    );
  }

  if (isMashpiProductionHost(host) && window.location.protocol !== 'https:') {
    console.warn('[Mashpi] Production site should be served over HTTPS.');
  }

  if (!isClerkEnabled()) {
    console.warn(
      '[Mashpi] VITE_CLERK_PUBLISHABLE_KEY is missing from this build — auth uses legacy guest login. Add the key on your host and redeploy.'
    );
  } else if (import.meta.env.VITE_CLERK_PUBLISHABLE_KEY?.trim().startsWith('pk_test_')) {
    console.warn(
      '[Mashpi] Clerk is using development keys (pk_test_…). For production, create a Clerk production instance and set VITE_CLERK_PUBLISHABLE_KEY to pk_live_… on Vercel, then redeploy.'
    );
  }

  const imageKit = import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT?.trim();
  const imageKitCdn = import.meta.env.VITE_USE_IMAGEKIT_CDN === 'true';
  if (!imageKit) {
    console.warn(
      '[Mashpi] VITE_IMAGEKIT_URL_ENDPOINT is missing — site videos (including Curated Experiences) will not play on Vercel because /videos/*.mp4 are not in git. Set VITE_IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/your_id and redeploy after uploading assets (backend: node scripts/upload-site-assets-to-imagekit.mjs).'
    );
  } else if (!imageKitCdn && import.meta.env.PROD) {
    console.warn(
      '[Mashpi] VITE_USE_IMAGEKIT_CDN is not true — production still uses ImageKit when the endpoint is set, but set VITE_USE_IMAGEKIT_CDN=true on Vercel for images too.'
    );
  }

  const mapsKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim();
  const mapId = import.meta.env.VITE_GOOGLE_MAP_ID?.trim();
  if (!mapsKey || !mapId) {
    console.warn(
      `[Mashpi] Google Maps env vars missing — region map uses OpenStreetMap. Set VITE_GOOGLE_MAPS_API_KEY and VITE_GOOGLE_MAP_ID; allow ${PRODUCTION_SITE_ORIGIN}/* and https://mashpifarms.com/* in Google Cloud HTTP referrers, then rebuild.`
    );
  }
}