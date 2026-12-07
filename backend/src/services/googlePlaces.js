import {
  DISCOVER_MAX_PER_TYPE,
  DISCOVER_RADIUS_METERS,
  FARM_COORDS,
} from '../data/nearbyPlacesConfig.js';

const PLACES_DETAILS_URL = (placeId) =>
  `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`;

const FIELD_MASK = [
  'id',
  'displayName',
  'formattedAddress',
  'location',
  'rating',
  'userRatingCount',
  'googleMapsUri',
  'photos',
  'editorialSummary',
  'regularOpeningHours',
  'nationalPhoneNumber',
  'websiteUri',
  'reviews',
].join(',');

const NEARBY_SEARCH_MASK = [
  'places.id',
  'places.displayName',
  'places.location',
  'places.rating',
  'places.userRatingCount',
  'places.googleMapsUri',
  'places.photos',
  'places.types',
].join(',');

function apiKey() {
  const key = process.env.GOOGLE_PLACES_API_KEY || process.env.GOOGLE_MAPS_API_KEY;
  if (!key) throw new Error('GOOGLE_PLACES_API_KEY is not set');
  return key;
}

function headers(fieldMask) {
  return {
    'Content-Type': 'application/json',
    'X-Goog-Api-Key': apiKey(),
    'X-Goog-FieldMask': fieldMask,
  };
}

export async function findPlaceIdByText(textQuery) {
  const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: headers('places.id,places.name'),
    body: JSON.stringify({ textQuery, maxResultCount: 1 }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data.error?.message || res.statusText;
    throw new Error(`Places search: ${msg}`);
  }
  const place = data.places?.[0];
  if (!place?.id) return null;
  return place.id.replace(/^places\//, '');
}

export async function fetchPlaceDetails(googlePlaceId) {
  const res = await fetch(PLACES_DETAILS_URL(googlePlaceId), {
    headers: headers(FIELD_MASK),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data.error?.message || res.statusText;
    throw new Error(`Places API: ${msg}`);
  }
  return data;
}

export async function searchNearbyByType(includedType) {
  const res = await fetch('https://places.googleapis.com/v1/places:searchNearby', {
    method: 'POST',
    headers: headers(NEARBY_SEARCH_MASK),
    body: JSON.stringify({
      includedTypes: [includedType],
      maxResultCount: DISCOVER_MAX_PER_TYPE,
      locationRestriction: {
        circle: {
          center: { latitude: FARM_COORDS.lat, longitude: FARM_COORDS.lng },
          radius: DISCOVER_RADIUS_METERS,
        },
      },
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data.error?.message || res.statusText;
    throw new Error(`Nearby search: ${msg}`);
  }
  return data.places || [];
}

export async function autocompletePlaceInput(input) {
  const trimmed = input?.trim();
  if (!trimmed || trimmed.length < 2) return [];

  const res = await fetch('https://places.googleapis.com/v1/places:autocomplete', {
    method: 'POST',
    headers: headers('suggestions.placePrediction.placeId,suggestions.placePrediction.text'),
    body: JSON.stringify({
      input: trimmed,
      locationBias: {
        circle: {
          center: { latitude: FARM_COORDS.lat, longitude: FARM_COORDS.lng },
          radius: 50000,
        },
      },
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data.error?.message || res.statusText;
    throw new Error(`Autocomplete: ${msg}`);
  }
  return (data.suggestions || [])
    .map((s) => s.placePrediction)
    .filter(Boolean)
    .map((p) => ({
      placeId: (p.placeId || p.place || '').replace(/^places\//, ''),
      label: p.text?.text || '',
    }))
    .filter((p) => p.placeId && p.label && /^ChIJ[\w-]+$/.test(p.placeId))
    .slice(0, 8);
}

export async function fetchDrivingDuration(destLat, destLng) {
  const params = new URLSearchParams({
    origins: `${FARM_COORDS.lat},${FARM_COORDS.lng}`,
    destinations: `${destLat},${destLng}`,
    mode: 'driving',
    key: apiKey(),
  });
  const res = await fetch(`https://maps.googleapis.com/maps/api/distancematrix/json?${params}`);
  const data = await res.json();
  if (data.status !== 'OK') {
    const hint = data.error_message ? `: ${data.error_message}` : '';
    throw new Error(`Distance Matrix: ${data.status}${hint}`);
  }
  const el = data.rows?.[0]?.elements?.[0];
  if (el?.status !== 'OK' || !el.duration?.text) return null;
  return el.duration.text;
}

export async function fetchPlacePhotoStream(photoName) {
  const params = new URLSearchParams({
    maxHeightPx: '480',
    maxWidthPx: '720',
  });
  const url = `https://places.googleapis.com/v1/${photoName}/media?${params}`;
  const res = await fetch(url, {
    headers: { 'X-Goog-Api-Key': apiKey() },
    redirect: 'follow',
  });
  if (!res.ok) {
    throw new Error(`Place photo: ${res.status}`);
  }
  return res;
}

export function mapDetailsToCache(placeKey, googlePlaceId, details, driveDurationText) {
  const photoName = details.photos?.[0]?.name || null;
  const summary = details.editorialSummary?.text || details.editorialSummary?.overview || null;
  const hours = details.regularOpeningHours?.weekdayDescriptions || [];
  const openNow =
    typeof details.regularOpeningHours?.openNow === 'boolean'
      ? details.regularOpeningHours.openNow
      : null;

  const reviews = (details.reviews || []).slice(0, 1).map((r) => ({
    text: r.text?.text || r.originalText?.text || '',
    authorName: r.authorAttribution?.displayName || 'Google user',
    rating: r.rating ?? null,
    publishTime: r.publishTime || null,
  }));

  return {
    placeKey,
    googlePlaceId,
    googleName: details.displayName?.text || null,
    lat: details.location?.latitude ?? null,
    lng: details.location?.longitude ?? null,
    rating: details.rating ?? null,
    userRatingCount: details.userRatingCount ?? null,
    googleMapsUri: details.googleMapsUri || null,
    editorialSummary: summary,
    driveDurationText: driveDurationText || null,
    openingHours: hours,
    openNow,
    websiteUri: details.websiteUri || null,
    nationalPhoneNumber: details.nationalPhoneNumber || null,
    reviews,
    photoName,
    syncedAt: new Date(),
  };
}

export function mapNearbySearchPlace(place) {
  const googlePlaceId = (place.id || '').replace(/^places\//, '');
  return {
    googlePlaceId,
    name: place.displayName?.text || 'Place',
    rating: place.rating ?? null,
    userRatingCount: place.userRatingCount ?? null,
    googleMapsUri: place.googleMapsUri || null,
    lat: place.location?.latitude ?? null,
    lng: place.location?.longitude ?? null,
    photoName: place.photos?.[0]?.name || null,
    types: place.types || [],
  };
}