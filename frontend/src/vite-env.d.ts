/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  /** Public site origin, no trailing slash (e.g. https://www.mashpifarms.com). */
  readonly VITE_SITE_URL?: string;
  /** Browser key — restrict by HTTP referrer. Enables Google Maps tiles on the region map. */
  readonly VITE_GOOGLE_MAPS_API_KEY?: string;
  /** Map ID from Google Cloud → Maps → Map Management (required for Advanced Markers). */
  readonly VITE_GOOGLE_MAP_ID?: string;
  /** Clerk publishable key (pk_test_… / pk_live_…). Pull with `npx clerk env pull` in frontend/. */
  readonly VITE_CLERK_PUBLISHABLE_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}