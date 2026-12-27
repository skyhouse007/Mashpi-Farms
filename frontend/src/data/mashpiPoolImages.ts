/** Pool & villa stills — graded under /images/mashpi/pool/. */

export type MashpiPoolCard = {
  src: string;
  alt: string;
  title: string;
  caption: string;
};

export const MASHPI_POOL_PRIMARY: MashpiPoolCard[] = [
  {
    src: '/images/mashpi/pool/pool-hero-mural.webp',
    alt: 'Poolside mural and turquoise water at Mashpi Farms',
    title: 'Poolside art',
    caption: 'Hand-painted tiles and calm water for long afternoons in the shade.',
  },
  {
    src: '/images/mashpi/pool/pool-gazebo-view.webp',
    alt: 'Pool gazebo and garden viewed across the deck at Mashpi Farms',
    title: 'Gazebo & garden',
    caption: 'A shaded pavilion at the water’s edge—read, nap, or watch light on the palms.',
  },
  {
    src: '/images/mashpi/pool/pool-terrace-palms.webp',
    alt: 'Pool terrace lined with palms at Mashpi Farms',
    title: 'Terrace & palms',
    caption: 'Open terrace tiles framed by palms—bright by day, lantern-quiet by evening.',
  },
];

export const MASHPI_POOL_EXTRAS = [
  { src: '/images/mashpi/pool/extras/pool-mural-angle.webp', alt: 'Angled view of the pool mural at Mashpi Farms' },
  { src: '/images/mashpi/pool/extras/pool-foliage-frame.webp', alt: 'Pool framed by tropical foliage at Mashpi Farms' },
  { src: '/images/mashpi/pool/extras/pool-deck-flare.webp', alt: 'Sun flare on the pool deck tiles at Mashpi Farms' },
] as const;

export const MASHPI_POOL_GALLERY_PHOTOS = MASHPI_POOL_PRIMARY.map(({ src, alt }) => ({ src, alt }));