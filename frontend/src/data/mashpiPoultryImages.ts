/** Poultry & coop stills — graded under /images/mashpi/poultry/. */

export type MashpiPoultryCard = {
  src: string;
  alt: string;
  title: string;
  caption: string;
};

export const MASHPI_POULTRY_PRIMARY: MashpiPoultryCard[] = [
  {
    src: '/images/mashpi/poultry/poultry-flock-hero.webp',
    alt: 'Mixed poultry flock on red clay at Mashpi Farms',
    title: 'The flock',
    caption: 'Guinea fowl and chickens foraging together on the sun-warmed clay.',
  },
  {
    src: '/images/mashpi/poultry/ducks-lineup-clay.webp',
    alt: 'Ducks lined up along the farm enclosure at Mashpi Farms',
    title: 'Ducks on clay',
    caption: 'A neat row along the fence—calm waterbirds in afternoon light.',
  },
  {
    src: '/images/mashpi/poultry/silver-pair-coop.webp',
    alt: 'Silver-feathered pair near the coop at Mashpi Farms',
    title: 'Coop companions',
    caption: 'Soft plumage and shaded bedding—quiet corner of the sanctuary pens.',
  },
];

export const MASHPI_POULTRY_EXTRAS = [
  { src: '/images/mashpi/poultry/extras/silver-pair-alt.webp', alt: 'Alternate view of silver-feathered pair at Mashpi Farms' },
  { src: '/images/mashpi/poultry/extras/flock-canopy-backup.webp', alt: 'Poultry flock under tree canopy at Mashpi Farms' },
] as const;

export const MASHPI_POULTRY_GALLERY_PHOTOS = MASHPI_POULTRY_PRIMARY.map(({ src, alt }) => ({ src, alt }));