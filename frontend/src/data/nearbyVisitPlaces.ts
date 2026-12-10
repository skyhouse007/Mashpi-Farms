import { FARM_LOCATION } from './farmLocation';

export const FARM_COORDS = FARM_LOCATION.coordinates;

const IMG = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=640&h=360&q=80`;

export type NearbyVisitPlace = {
  id: string;
  name: string;
  distance: string;
  category: string;
  description: string;
  imageUrl: string;
  lat: number;
  lng: number;
  mapsQuery: string;
  /** From Google Places when API is configured */
  googleMapsUri?: string | null;
  rating?: number | null;
  userRatingCount?: number | null;
  openingHours?: string[] | null;
  openNow?: boolean | null;
  websiteUri?: string | null;
  phone?: string | null;
  review?: {
    text: string;
    authorName: string;
    rating?: number | null;
  } | null;
  dataSource?: 'google' | 'static';
  imageSource?: 'google' | 'fallback';
};

export type DiscoverPlace = {
  id: string;
  name: string;
  rating?: number | null;
  userRatingCount?: number | null;
  googleMapsUri?: string | null;
  lat?: number | null;
  lng?: number | null;
  types?: string[];
  imageUrl?: string | null;
  imageSource?: 'google' | null;
};

/** Places guests can visit near Mashpi Farms (no fixed day order). */
export const NEARBY_VISIT_PLACES: NearbyVisitPlace[] = [
  {
    id: 'observatory',
    name: 'Gauribidanur Radio Observatory',
    distance: '~15 min',
    category: 'Science',
    description:
      'Solar radio astronomy antennas beside farming country—one of the few places where village fields and space science share the horizon.',
    imageUrl: IMG('photo-1451187580459-43490279c0fa'),
    lat: 13.6094,
    lng: 77.5205,
    mapsQuery: 'Gauribidanur Radio Observatory',
  },
  {
    id: 'vidurashwatha',
    name: 'Vidurashwatha memorial',
    distance: '~45 min',
    category: 'History',
    description:
      'Freedom memorial where villagers were fired upon in 1938—quiet grounds and pillars that keep their courage alive.',
    imageUrl: IMG('photo-1565008576549-57569a04cb4d'),
    lat: 13.4527,
    lng: 77.803,
    mapsQuery: 'Vidurashwatha Memorial Karnataka',
  },
  {
    id: 'ghati',
    name: 'Ghati Subramanya Temple',
    distance: '~50 min',
    category: 'Temple',
    description:
      'Hill shrine north of the plains with granite steps and Dravidian architecture above the countryside.',
    imageUrl: IMG('photo-1582510000544-dcfcf40d78de'),
    lat: 13.1777,
    lng: 77.4583,
    mapsQuery: 'Ghati Subramanya Temple Karnataka',
  },
  {
    id: 'nandi',
    name: 'Nandi Hills',
    distance: '~1 hr',
    category: 'Nature',
    description: 'Misty ridgelines, Tipu-era fort walls, and sunrise views above Chikkaballapur.',
    imageUrl: IMG('photo-1506905925346-21bda4d32df4'),
    lat: 13.3702,
    lng: 77.6835,
    mapsQuery: 'Nandi Hills Karnataka',
  },
  {
    id: 'lepakshi',
    name: 'Lepakshi Temple',
    distance: '~1 hr 15 min',
    category: 'Heritage',
    description:
      'Vijayanagara-era temple with the hanging pillar, frescoed ceilings, and giant Nandi sculpture.',
    imageUrl: IMG('photo-1524492412937-d280bd9db8b0'),
    lat: 13.8146,
    lng: 77.285,
    mapsQuery: 'Lepakshi Veerabhadra Temple',
  },
  {
    id: 'gauribidanur',
    name: 'Gauribidanur town',
    distance: '~20 min',
    category: 'Local life',
    description:
      'Markets, silk units, and everyday taluk life—a short hop for supplies or a simple lunch in town.',
    imageUrl: IMG('photo-1469854523086-cc02afe5c088'),
    lat: 13.61,
    lng: 77.519,
    mapsQuery: 'Gauribidanur Karnataka',
  },
  {
    id: 'hn-science-park',
    name: 'Dr. H. N. Science Park',
    distance: '~25 min',
    category: 'Science',
    description:
      'Hands-on galleries, outdoor exhibits, and a mini planetarium at Hosur near Gauribidanur—built to spark curiosity in children and families.',
    imageUrl: IMG('photo-1532094349884-543ec5fa9327'),
    lat: 13.5785,
    lng: 77.4912,
    mapsQuery: 'Dr H Narasimhaiah Sub Regional Science Centre Hosur Gauribidanur',
  },
  {
    id: 'madhugiri',
    name: 'Madhugiri Hill',
    distance: '~1 hr 10 min',
    category: 'Nature',
    description:
      'A dramatic monolith fort and sunrise hike—one of Karnataka’s great granite hills, with sweeping views from the summit.',
    imageUrl: IMG('photo-1464822759023-fed622ff2c3b'),
    lat: 13.6598,
    lng: 77.2122,
    mapsQuery: 'Madhugiri Fort Karnataka',
  },
];

export type HoverSpotId = 'mashpi' | (typeof NEARBY_VISIT_PLACES)[number]['id'];

export function googleMapsPlaceUrl(place: NearbyVisitPlace) {
  if (place.googleMapsUri) return place.googleMapsUri;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.mapsQuery)}`;
}

export function googleMapsDirectionsFromFarm(place: NearbyVisitPlace) {
  const params = new URLSearchParams({
    api: '1',
    origin: `${FARM_COORDS.lat},${FARM_COORDS.lng}`,
    destination: `${place.lat},${place.lng}`,
    travelmode: 'driving',
  });
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

export function mapMarkerPositions(places: NearbyVisitPlace[]): [number, number][] {
  return [[FARM_COORDS.lat, FARM_COORDS.lng], ...places.map((p) => [p.lat, p.lng] as [number, number])];
}