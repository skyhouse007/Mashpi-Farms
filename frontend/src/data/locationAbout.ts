/** Narrative copy for the home page location section. */
export const LOCATION_HEADING = 'Where the Fields Listen to the Sun';

export const LOCATION_STORY = [
  'About 86 km north of Bengaluru, the city slowly lets go. The road runs past Yelahanka and Doddaballapur, buildings give way to open land, and rocky hills rise on the horizon. Near Karnataka’s border with Andhra Pradesh lies Kotaladinne, a small village in Gauribidanur taluk, and home to Mashpi Farms.',
  'This is farming country. Fields of ragi, maize and groundnut change with the seasons, and mango is grown here too. Mornings begin gently, and the days move at the pace of the village.',
  'It also has an unusual neighbour. Right beside the farm stands the Gauribidanur Radio Observatory, where scientists use antennas to study the Sun. Few places let village fields and space science share the same sky.',
  'History is close as well. A short drive away is Vidurashwatha, where villagers gathered for freedom in 1938 and many lost their lives to police gunfire. Its memorial keeps their courage alive.',
  'Quiet, open and full of stories, Kotaladinne is not a place you rush through. It is a place you come to slow down.',
];

export type GettingHereRoute = {
  label: string;
  icon: 'plane' | 'city';
};

export const GETTING_HERE_ROUTES: GettingHereRoute[] = [
  { label: '1 hr 30 min from Kempegowda International Airport, Bangalore', icon: 'plane' },
  { label: '1 hr 45 min from Bangalore city', icon: 'city' },
  { label: '45 min from Doddaballapur', icon: 'city' },
];