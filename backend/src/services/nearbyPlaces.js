import { mediaUrl } from '../lib/mediaUrl.js';
import NearbyPlaceCache from '../models/NearbyPlaceCache.js';
import NearbyDiscoverCache from '../models/NearbyDiscoverCache.js';
import {
  DISCOVER_NEARBY_TYPES,
  MASHPI_FARM_CONFIG,
  NEARBY_PLACES_CONFIG,
  resolveGooglePlaceId,
} from '../data/nearbyPlacesConfig.js';
import {
  fetchDrivingDuration,
  fetchPlaceDetails,
  findPlaceIdByText,
  mapDetailsToCache,
  mapNearbySearchPlace,
  searchNearbyByType,
} from './googlePlaces.js';

const CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000;

function hasGoogleKey() {
  return Boolean(process.env.GOOGLE_PLACES_API_KEY || process.env.GOOGLE_MAPS_API_KEY);
}

function cacheIsFresh(doc) {
  if (!doc?.syncedAt) return false;
  return Date.now() - new Date(doc.syncedAt).getTime() < CACHE_MAX_AGE_MS;
}

async function resolveOrFindGooglePlaceId(config) {
  let googlePlaceId = resolveGooglePlaceId(config);
  if (googlePlaceId || !hasGoogleKey()) return googlePlaceId;
  try {
    googlePlaceId = await findPlaceIdByText(config.mapsQuery || config.name);
    if (googlePlaceId) console.log(`Resolved Place ID for ${config.id} via search`);
  } catch (e) {
    console.warn(`Place search failed for ${config.id}:`, e.message);
  }
  return googlePlaceId || '';
}

export async function syncOnePlace(config, { force = false, googlePlaceId: placeIdHint } = {}) {
  const googlePlaceId = placeIdHint || (await resolveOrFindGooglePlaceId(config));
  if (!googlePlaceId || !hasGoogleKey()) return null;

  let cached = await NearbyPlaceCache.findOne({ placeKey: config.id });
  if (!force && cacheIsFresh(cached) && cached?.googlePlaceId === googlePlaceId) {
    return cached;
  }

  const details = await fetchPlaceDetails(googlePlaceId);
  const destLat = details.location?.latitude ?? config.lat;
  const destLng = details.location?.longitude ?? config.lng;
  let driveDurationText = null;
  if (config.id !== 'mashpi') {
    try {
      driveDurationText = await fetchDrivingDuration(destLat, destLng);
    } catch (e) {
      console.warn(`Drive time failed for ${config.id}:`, e.message);
    }
  }

  const payload = mapDetailsToCache(config.id, googlePlaceId, details, driveDurationText);
  cached = await NearbyPlaceCache.findOneAndUpdate(
    { placeKey: config.id },
    payload,
    { upsert: true, new: true }
  );
  return cached;
}

export async function syncDiscoverPlaces({ force = false } = {}) {
  if (!hasGoogleKey()) return { items: 0, reason: 'no_api_key' };

  const existing = await NearbyDiscoverCache.findOne({ slug: 'default' });
  if (!force && cacheIsFresh(existing)) {
    return { items: existing.items?.length || 0, cached: true };
  }

  const curatedIds = new Set(
    (await NearbyPlaceCache.find({ placeKey: { $in: NEARBY_PLACES_CONFIG.map((c) => c.id) } })).map(
      (c) => c.googlePlaceId
    )
  );

  const merged = new Map();
  for (const type of DISCOVER_NEARBY_TYPES) {
    try {
      const places = await searchNearbyByType(type);
      for (const p of places) {
        const item = mapNearbySearchPlace(p);
        if (!item.googlePlaceId || curatedIds.has(item.googlePlaceId)) continue;
        if (!merged.has(item.googlePlaceId)) merged.set(item.googlePlaceId, item);
      }
    } catch (e) {
      console.warn(`Discover search (${type}):`, e.message);
    }
  }

  const items = Array.from(merged.values()).slice(0, 16);
  await NearbyDiscoverCache.findOneAndUpdate(
    { slug: 'default' },
    { items, syncedAt: new Date() },
    { upsert: true, new: true }
  );
  return { items: items.length };
}

export async function syncAllNearbyPlaces({ force = false } = {}) {
  if (!hasGoogleKey()) {
    return { synced: 0, skipped: NEARBY_PLACES_CONFIG.length, reason: 'no_api_key' };
  }
  let synced = 0;
  const errors = [];
  for (const config of NEARBY_PLACES_CONFIG) {
    const googlePlaceId = await resolveOrFindGooglePlaceId(config);
    if (!googlePlaceId) continue;
    try {
      await syncOnePlace(config, { force, googlePlaceId });
      synced += 1;
    } catch (e) {
      errors.push({ id: config.id, message: e.message });
      console.error(`Nearby sync ${config.id}:`, e.message);
    }
  }

  try {
    const mashpiId = await resolveOrFindGooglePlaceId(MASHPI_FARM_CONFIG);
    if (mashpiId) {
      await syncOnePlace(MASHPI_FARM_CONFIG, { force, googlePlaceId: mashpiId });
      synced += 1;
    }
  } catch (e) {
    errors.push({ id: 'mashpi', message: e.message });
    console.error('Mashpi sync:', e.message);
  }

  const discover = await syncDiscoverPlaces({ force });
  return { synced, errors, discover };
}

export function photoUrlForPlace(placeKey, req) {
  const base = process.env.API_PUBLIC_URL || `${req.protocol}://${req.get('host')}`;
  return `${base}/api/nearby-places/${placeKey}/photo`;
}

function discoverPhotoUrl(index, req) {
  const base = process.env.API_PUBLIC_URL || `${req.protocol}://${req.get('host')}`;
  return `${base}/api/nearby-places/discover/${index}/photo`;
}

function publicPlaceFromConfig(config, cache, req) {
  const googleEnriched = Boolean(cache?.googlePlaceId && cache?.syncedAt);
  const distance =
    cache?.driveDurationText != null ? cache.driveDurationText : config.distance;
  const lat = cache?.lat ?? config.lat;
  const lng = cache?.lng ?? config.lng;
  const name = cache?.googleName || config.name;
  const description = cache?.editorialSummary?.trim() || config.description;

  let imageUrl = mediaUrl(config.fallbackImageUrl);
  let imageSource = 'fallback';
  if (googleEnriched && cache.photoName) {
    imageUrl = photoUrlForPlace(config.id, req);
    imageSource = 'google';
  }

  return {
    id: config.id,
    name,
    distance,
    category: config.category,
    description,
    imageUrl,
    lat,
    lng,
    mapsQuery: config.mapsQuery,
    googleMapsUri: cache?.googleMapsUri || null,
    rating: cache?.rating ?? null,
    userRatingCount: cache?.userRatingCount ?? null,
    openingHours: cache?.openingHours?.length ? cache.openingHours : null,
    openNow: cache?.openNow ?? null,
    websiteUri: cache?.websiteUri || null,
    phone: cache?.nationalPhoneNumber || null,
    review: cache?.reviews?.[0] || null,
    dataSource: googleEnriched ? 'google' : 'static',
    imageSource,
  };
}

export async function buildDiscoverResponse(req, { refresh = false } = {}) {
  if (refresh && hasGoogleKey()) {
    await syncDiscoverPlaces({ force: true });
  } else if (hasGoogleKey()) {
    const existing = await NearbyDiscoverCache.findOne({ slug: 'default' });
    if (!cacheIsFresh(existing)) {
      try {
        await syncDiscoverPlaces({ force: false });
      } catch (e) {
        console.warn('Discover lazy sync:', e.message);
      }
    }
  }

  const doc = await NearbyDiscoverCache.findOne({ slug: 'default' });
  const items = (doc?.items || []).map((item, index) => ({
    id: item.googlePlaceId,
    name: item.name,
    rating: item.rating,
    userRatingCount: item.userRatingCount,
    googleMapsUri: item.googleMapsUri,
    lat: item.lat,
    lng: item.lng,
    types: item.types,
    imageUrl: item.photoName ? discoverPhotoUrl(index, req) : null,
    imageSource: item.photoName ? 'google' : null,
  }));

  return {
    items,
    meta: { syncedAt: doc?.syncedAt || null, googleConfigured: hasGoogleKey() },
  };
}

export async function buildNearbyResponse(req, { refresh = false } = {}) {
  const allKeys = [...NEARBY_PLACES_CONFIG.map((c) => c.id), 'mashpi'];
  const caches = await NearbyPlaceCache.find({ placeKey: { $in: allKeys } });
  const byKey = new Map(caches.map((c) => [c.placeKey, c]));

  if (refresh && hasGoogleKey()) {
    await syncAllNearbyPlaces({ force: true });
  } else if (hasGoogleKey()) {
    for (const config of NEARBY_PLACES_CONFIG) {
      if (!(await resolveOrFindGooglePlaceId(config))) continue;
      const existing = byKey.get(config.id);
      if (!cacheIsFresh(existing)) {
        try {
          const updated = await syncOnePlace(config);
          if (updated) byKey.set(config.id, updated);
        } catch (e) {
          console.warn(`Lazy sync ${config.id}:`, e.message);
        }
      }
    }
    const mashpiExisting = byKey.get('mashpi');
    if (!cacheIsFresh(mashpiExisting)) {
      try {
        const mashpiId = await resolveOrFindGooglePlaceId(MASHPI_FARM_CONFIG);
        if (mashpiId) {
          const updated = await syncOnePlace(MASHPI_FARM_CONFIG, { googlePlaceId: mashpiId });
          if (updated) byKey.set('mashpi', updated);
        }
      } catch (e) {
        console.warn('Lazy Mashpi sync:', e.message);
      }
    }
  }

  const places = NEARBY_PLACES_CONFIG.map((config) =>
    publicPlaceFromConfig(config, byKey.get(config.id), req)
  );
  const mashpi = publicPlaceFromConfig(MASHPI_FARM_CONFIG, byKey.get('mashpi'), req);

  return {
    places,
    mashpi,
    meta: { dataSource: hasGoogleKey() ? 'google' : 'static', googleConfigured: hasGoogleKey() },
  };
}