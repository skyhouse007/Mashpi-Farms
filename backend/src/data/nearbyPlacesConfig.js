/** Farm center (JC3G+VV2). */
export const FARM_COORDS = { lat: 13.4028, lng: 77.3536 };

/**
 * Curated nearby spots. Paste each Google Place ID into `googlePlaceId`
 * (Maps → place → Share → copy link contains place_id, or use Place ID finder).
 * Or set env PLACE_ID_OBSERVATORY, PLACE_ID_VIDURASHWATHA, etc.
 */
export const NEARBY_PLACES_CONFIG = [
  {
    id: 'observatory',
    googlePlaceId: '',
    name: 'Gauribidanur Radio Observatory',
    distance: '~15 min',
    category: 'Science',
    description:
      'Solar radio astronomy antennas beside farming country—one of the few places where village fields and space science share the horizon.',
    fallbackImageUrl:
      'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=640&h=360&q=80',
    lat: 13.6094,
    lng: 77.5205,
    mapsQuery: 'Gauribidanur Radio Observatory',
  },
  {
    id: 'vidurashwatha',
    googlePlaceId: '',
    name: 'Vidurashwatha memorial',
    distance: '~45 min',
    category: 'History',
    description:
      'Freedom memorial where villagers were fired upon in 1938—quiet grounds and pillars that keep their courage alive.',
    fallbackImageUrl:
      'https://images.unsplash.com/photo-1565008576549-57569a04cb4d?auto=format&fit=crop&w=640&h=360&q=80',
    lat: 13.4527,
    lng: 77.803,
    mapsQuery: 'Vidurashwatha Memorial Karnataka',
  },
  {
    id: 'ghati',
    googlePlaceId: '',
    name: 'Ghati Subramanya Temple',
    distance: '~50 min',
    category: 'Temple',
    description:
      'Hill shrine near Doddaballapur with granite steps and Dravidian architecture above the plains.',
    fallbackImageUrl:
      'https://images.unsplash.com/photo-1582510000544-dcfcf40d78de?auto=format&fit=crop&w=640&h=360&q=80',
    lat: 13.1777,
    lng: 77.4583,
    mapsQuery: 'Ghati Subramanya Temple Karnataka',
  },
  {
    id: 'nandi',
    googlePlaceId: '',
    name: 'Nandi Hills',
    distance: '~1 hr',
    category: 'Nature',
    description: 'Misty ridgelines, Tipu-era fort walls, and sunrise views above Chikkaballapur.',
    fallbackImageUrl:
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=640&h=360&q=80',
    lat: 13.3702,
    lng: 77.6835,
    mapsQuery: 'Nandi Hills Karnataka',
  },
  {
    id: 'lepakshi',
    googlePlaceId: '',
    name: 'Lepakshi Temple',
    distance: '~1 hr 15 min',
    category: 'Heritage',
    description:
      'Vijayanagara-era temple with the hanging pillar, frescoed ceilings, and giant Nandi sculpture.',
    fallbackImageUrl:
      'https://images.unsplash.com/photo-1524492412937-d280bd9db8b0?auto=format&fit=crop&w=640&h=360&q=80',
    lat: 13.8146,
    lng: 77.285,
    mapsQuery: 'Lepakshi Veerabhadra Temple',
  },
  {
    id: 'gauribidanur',
    googlePlaceId: '',
    name: 'Gauribidanur town',
    distance: '~20 min',
    category: 'Local life',
    description:
      'Markets, silk units, and everyday taluk life—a short hop for supplies or a simple lunch in town.',
    fallbackImageUrl:
      'https://images.unsplash.com/photo-1469854523086-cc02afe5c088?auto=format&fit=crop&w=640&h=360&q=80',
    lat: 13.61,
    lng: 77.519,
    mapsQuery: 'Gauribidanur Karnataka',
  },
  {
    id: 'doddaballapur',
    googlePlaceId: '',
    name: 'Doddaballapur',
    distance: '~40 min',
    category: 'Town',
    description:
      'Historic town on the road toward Bengaluru—temples, snacks, and services on the way to or from the city.',
    fallbackImageUrl:
      'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=640&h=360&q=80',
    lat: 13.2925,
    lng: 77.5362,
    mapsQuery: 'Doddaballapur Karnataka',
  },
  {
    id: 'bengaluru',
    googlePlaceId: '',
    name: 'Bengaluru city',
    distance: '~1 hr 30 min',
    category: 'City',
    description:
      'Museums, dining, and Kempegowda International Airport—useful for arrival, departure, or a night in the city.',
    fallbackImageUrl:
      'https://images.unsplash.com/photo-1596176530439-854f5c24e774?auto=format&fit=crop&w=640&h=360&q=80',
    lat: 12.9716,
    lng: 77.5946,
    mapsQuery: 'Bengaluru Karnataka',
  },
];

const ENV_PLACE_ID_KEYS = {
  observatory: 'PLACE_ID_OBSERVATORY',
  vidurashwatha: 'PLACE_ID_VIDURASHWATHA',
  ghati: 'PLACE_ID_GHATI',
  nandi: 'PLACE_ID_NANDI',
  lepakshi: 'PLACE_ID_LEPAKSHI',
  gauribidanur: 'PLACE_ID_GAURIBIDANUR',
  doddaballapur: 'PLACE_ID_DODDABALLAPUR',
  bengaluru: 'PLACE_ID_BENGALURU',
};

export const MASHPI_FARM_CONFIG = {
  id: 'mashpi',
  googlePlaceId: '',
  name: 'Mashpi Farms',
  distance: '',
  category: 'You are here',
  description:
    'Your base in Bommasettihalli, Kotaladinne—cottages, farmland, and the green belt north of Bengaluru.',
  fallbackImageUrl: '/hero/slide-2.jpg',
  lat: FARM_COORDS.lat,
  lng: FARM_COORDS.lng,
  mapsQuery: 'Mashpi Farms, Bommasettihalli, Kotaladinne, Karnataka 561210',
};

export const DISCOVER_NEARBY_TYPES = [
  'tourist_attraction',
  'hindu_temple',
  'park',
  'museum',
];

export const DISCOVER_RADIUS_METERS = 40000;
export const DISCOVER_MAX_PER_TYPE = 5;

export function resolveGooglePlaceId(config) {
  if (config.googlePlaceId?.trim()) return config.googlePlaceId.trim();
  if (config.id === 'mashpi' && process.env.PLACE_ID_MASHPI?.trim()) {
    return process.env.PLACE_ID_MASHPI.trim();
  }
  const envKey = ENV_PLACE_ID_KEYS[config.id];
  const fromEnv = envKey ? process.env[envKey]?.trim() : '';
  return fromEnv || '';
}