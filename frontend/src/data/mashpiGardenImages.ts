/** Garden & sanctuary stills — graded under /images/mashpi/garden/. */

export type MashpiGardenCard = {
  src: string;
  alt: string;
  title: string;
  caption: string;
};

export const MASHPI_GARDEN_PRIMARY: MashpiGardenCard[] = [
  {
    src: '/images/mashpi/garden/sanctuary-buddha-detail.webp',
    alt: 'Close view of the Buddha statue among greenery at Mashpi Farms',
    title: 'Garden detail',
    caption: 'Textured stone and layered planting frame the sanctuary in dappled light.',
  },
  {
    src: '/images/mashpi/garden/garden-bench-dappled.webp',
    alt: 'Garden bench in dappled sunlight at Mashpi Farms',
    title: 'Dappled bench',
    caption: 'Wooden benches tucked in the grove—pause here with a book or chai.',
  },
];

export const MASHPI_GARDEN_EXTRAS = [
  {
    src: '/images/mashpi/garden/extras/buddha-wide-backup.webp',
    alt: 'Wide view of the Buddha sanctuary garden at Mashpi Farms',
  },
  {
    src: '/images/mashpi/garden/extras/grove-palms-bench.webp',
    alt: 'Palms and bench in the garden grove at Mashpi Farms',
  },
  {
    src: '/images/mashpi/garden/extras/palms-bench-alt.webp',
    alt: 'Alternate view of palms and garden bench at Mashpi Farms',
  },
] as const;

export const MASHPI_GARDEN_GALLERY_PHOTOS = MASHPI_GARDEN_PRIMARY.map(({ src, alt }) => ({ src, alt }));