/** Duck pond & rock waterfall — graded under /images/mashpi/pond/. */

export type MashpiPondCard = {
  src: string;
  alt: string;
  title: string;
  caption: string;
};

export const MASHPI_POND_PRIMARY: MashpiPondCard[] = [
  {
    src: '/images/mashpi/pond/pond-ducks-bokeh-hero.webp',
    alt: 'White ducks on the Mashpi Farms pond with soft bokeh',
    title: 'Ducks on the pond',
    caption: 'Shallow depth and bright feathers—highlights recovered so whites stay silky, not clipped.',
  },
  {
    src: '/images/mashpi/pond/pond-ducks-bamboo-wide.webp',
    alt: 'Wide view of ducks on the pond framed by bamboo at Mashpi Farms',
    title: 'Bamboo frame',
    caption: 'Cool midday balance warmed toward golden hour without neon on beaks or foliage.',
  },
];

export const MASHPI_POND_GALLERY_PHOTOS = MASHPI_POND_PRIMARY.map(({ src, alt }) => ({ src, alt }));