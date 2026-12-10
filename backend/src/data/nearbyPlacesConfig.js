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
      'Hill shrine north of the plains with granite steps and Dravidian architecture above the countryside.',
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
    id: 'hn-science-park',
    googlePlaceId: '',
    name: 'Dr. H. N. Science Park',
    distance: '~25 min',
    category: 'Science',
    description:
      'Hands-on galleries, outdoor exhibits, and a mini planetarium at Hosur near Gauribidanur—built to spark curiosity in children and families.',
    fallbackImageUrl:
      'https://images.unsplash.com/photo-1532094349884-543ec5fa9327?auto=format&fit=crop&w=640&h=360&q=80',
    lat: 13.5785,
    lng: 77.4912,
    mapsQuery: 'Dr H Narasimhaiah Sub Regional Science Centre Hosur Gauribidanur',
  },
  {
    id: 'madhugiri',
    googlePlaceId: '',
    name: 'Madhugiri Hill',
    distance: '~1 hr 10 min',
    category: 'Nature',
    description:
      'A dramatic monolith fort and sunrise hike—one of Karnataka’s great granite hills, with sweeping views from the summit.',
    fallbackImageUrl:
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=640&h=360&q=80',
    lat: 13.6598,
    lng: 77.2122,
    mapsQuery: 'Madhugiri Fort Karnataka',
  },
];

const ENV_PLACE_ID_KEYS = {
  observatory: 'PLACE_ID_OBSERVATORY',
  vidurashwatha: 'PLACE_ID_VIDURASHWATHA',
  ghati: 'PLACE_ID_GHATI',
  nandi: 'PLACE_ID_NANDI',
  lepakshi: 'PLACE_ID_LEPAKSHI',
  gauribidanur: 'PLACE_ID_GAURIBIDANUR',
  'hn-science-park': 'PLACE_ID_HN_SCIENCE_PARK',
  madhugiri: 'PLACE_ID_MADHUGIRI',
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