import type { Farm } from '../types';
import { mediaUrl } from '../lib/mediaUrl';
import { FARM_LOCATION } from './farmLocation';

/** Offline / no-API preview — mirrors backend seed, with on-property photos. */
export const FARM_FALLBACK: Farm = {
  _id: 'fallback-farm',
  heroTitle: 'Mashpi Farms',
  heroSubtitle: 'Bangalore’s most considered nature-first luxury estate',
  heroImage: mediaUrl('/hero/slide-2.jpg'),
  about:
    'Spread across restored woodland and organic farmland near Kotaladinne, Mashpi Farms is where Karnataka’s biodiversity meets intentional hospitality. We are not a hotel pasted onto land—we are land that invites you to stay.',
  philosophy:
    'Luxury, to us, is agency: clean water, honest food, time unhurried, and design that disappears so the forest can speak.',
  experiences: [
    {
      title: 'Regenerative farm walks',
      description: 'Trace your meal from soil to kitchen with our head agronomist.',
    },
    {
      title: 'Forest bathing',
      description: 'Guided shinrin-yoku sessions along misted trails.',
    },
    {
      title: 'Chef’s table',
      description: 'Zero-mile dining under the banyan—menus change with the monsoon.',
    },
    {
      title: 'Wildlife observation',
      description: 'Ethical hides for peafowl, civet, and over forty bird species.',
    },
  ],
  sustainability: [
    '100% renewable energy on property',
    'Rainwater harvesting & greywater loops',
    'No single-use plastics',
    'Local employment & fair-wage guilds',
    'Native species reforestation program',
  ],
  gallery: [
    mediaUrl('/hero/slide-1.jpg'),
    mediaUrl('/hero/slide-3.jpg'),
    mediaUrl('/images/philosophy-cottage.jpg'),
  ],
  location: {
    address: FARM_LOCATION.full,
    city: 'Kotaladinne',
    region: 'Karnataka',
  },
};