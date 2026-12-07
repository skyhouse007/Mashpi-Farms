import { isClerkEnabled } from './clerk';
import { isUsingProductionApiFallback } from './apiBase';

/** One-time console hints when a production build is missing Vite env vars. */
export function logProductionDeployHints(): void {
  if (!import.meta.env.PROD || typeof window === 'undefined') return;

  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1') return;

  if (isUsingProductionApiFallback()) {
    console.warn(
      '[Mashpi] VITE_API_URL points at localhost (or is unset) on a live site — using https://mashpi.onrender.com/api. Set VITE_API_URL=https://mashpi.onrender.com/api on Vercel and redeploy.'
    );
  }

  if (!isClerkEnabled()) {
    console.warn(
      '[Mashpi] VITE_CLERK_PUBLISHABLE_KEY is missing from this build — auth uses legacy guest login. Add the key on your host and redeploy.'
    );
  }

  const mapsKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim();
  const mapId = import.meta.env.VITE_GOOGLE_MAP_ID?.trim();
  if (!mapsKey || !mapId) {
    console.warn(
      '[Mashpi] Google Maps env vars missing — region map uses OpenStreetMap. Set VITE_GOOGLE_MAPS_API_KEY and VITE_GOOGLE_MAP_ID, allow this domain in Google Cloud, and rebuild.'
    );
  }
}