import { FARM_LOCATION } from './farmLocation';

export const HOW_TO_REACH_TITLE_LINE = 'How to reach';
export const HOW_TO_REACH_TITLE_NAME = 'MashPi Farms';
export const HOW_TO_REACH_MAPS_URL = FARM_LOCATION.mapsUrl;

export type HowToReachRow = {
  id: string;
  label: string;
  kind: 'drive' | 'airport' | 'rail';
  items: { name: string; distance: string; duration: string }[];
};

export const HOW_TO_REACH_ROWS: HowToReachRow[] = [
  {
    id: 'driving',
    label: 'Driving distances',
    kind: 'drive',
    items: [
      { name: 'Bengaluru (KIA)', distance: '67 km', duration: '1 hr 30 min' },
      { name: 'Doddaballapura', distance: '30 km', duration: '40 min' },
      { name: 'Chikkaballapura', distance: '36 km', duration: '50 min' },
      { name: 'Nandi Hills', distance: '52 km', duration: '1 hr 10 min' },
      { name: 'Mysuru', distance: '188 km', duration: '3 hr 30 min' },
    ],
  },
  {
    id: 'airport',
    label: 'Nearby airport',
    kind: 'airport',
    items: [
      { name: 'Kempegowda International', distance: '67 km', duration: '1 hr 30 min' },
    ],
  },
  {
    id: 'rail',
    label: 'Closest railway stations',
    kind: 'rail',
    items: [
      { name: 'Gauribidanur', distance: '8 km', duration: '15 min' },
      { name: 'Doddaballapura', distance: '30 km', duration: '40 min' },
    ],
  },
];