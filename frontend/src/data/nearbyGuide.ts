export interface NearbyPlace {
  name: string;
  distance: string;
  description: string;
}

export const NEARBY_GUIDE_INTRO =
  'From Bommasettihalli and Kotaladinne, the Kanakapura corridor opens into granite hills, sacred rivers, and quiet village life—easy day trips between farm mornings and cottage evenings.';

export const NEARBY_PLACES: NearbyPlace[] = [
  {
    name: 'Nandi Hills',
    distance: '~55 km · 1 hr 15 min',
    description: 'Sunrise viewpoints, Tipu’s summer retreat ruins, and misty ridgelines above the Deccan plateau.',
  },
  {
    name: 'Sangama & Mekedatu',
    distance: '~40 km · 1 hr',
    description: 'Where the Arkavathi meets the Kaveri—coracle rides, riverside walks, and dramatic gorge views at Mekedatu.',
  },
  {
    name: 'Chunchi Falls',
    distance: '~45 km · 1 hr',
    description: 'Forest-lined cascades and picnic banks, best during and just after the monsoon.',
  },
  {
    name: 'Savandurga',
    distance: '~50 km · 1 hr 15 min',
    description: 'Asia’s largest monolith—guided treks for confident hikers; leave early for cooler climbs.',
  },
  {
    name: 'Kanakapura town',
    distance: '~25 km · 40 min',
    description: 'Silk weaving units, spice markets, and lakeside stops on the road back toward Bangalore.',
  },
  {
    name: 'Bangalore city',
    distance: '~75 km · 1 hr 30 min',
    description: 'Museums, dining, and Kempegowda International Airport—ideal for arrival or departure buffers.',
  },
];