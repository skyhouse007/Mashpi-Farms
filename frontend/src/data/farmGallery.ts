import { mediaUrl } from '../lib/mediaUrl';

export type FarmGalleryImage = {
  src: string;
  alt: string;
};

/** On-property photos on ImageKit under /mashpi/site/… */
export const FARM_GALLERY: FarmGalleryImage[] = [
  {
    src: mediaUrl('/hero/slide-2.jpg'),
    alt: 'Mashpi Farms cottage nestled in tropical gardens and flowering vines',
  },
  {
    src: mediaUrl('/hero/slide-3.jpg'),
    alt: 'Villa façade with bougainvillea and lush greenery at Mashpi Farms',
  },
  {
    src: mediaUrl('/hero/slide-4.jpg'),
    alt: 'Cottage at dusk with lit balcony and wooden roof at Mashpi Farms',
  },
  {
    src: mediaUrl('/hero/slide-1.jpg'),
    alt: 'Garden pond, palms, and bamboo at Mashpi Farms',
  },
  {
    src: mediaUrl('/images/philosophy-cottage.jpg'),
    alt: 'Cottage wrapped in flowering vines at Mashpi Farms',
  },
];