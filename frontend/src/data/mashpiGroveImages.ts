/** Tropical grove & palms — graded under /images/mashpi/grove/. */

export type MashpiGroveCard = {
  src: string;
  alt: string;
  title: string;
  caption: string;
};

export const MASHPI_GROVE_PRIMARY: MashpiGroveCard[] = [
  {
    src: '/images/mashpi/grove/grove-palm-path.webp',
    alt: 'Palm-lined path through the tropical grove at Mashpi Farms',
    title: 'Palm path',
    caption: 'Filtered sunlight on the red-clay track—walk slowly and listen for hornbills.',
  },
  {
    src: '/images/mashpi/grove/grove-golden-canopy.webp',
    alt: 'Golden light through tropical canopy at Mashpi Farms',
    title: 'Golden canopy',
    caption: 'Backlit fronds turn honey-gold in late afternoon across the grove.',
  },
  {
    src: '/images/mashpi/grove/grove-coconut-detail.webp',
    alt: 'Coconut palms and understory detail at Mashpi Farms',
    title: 'Coconut grove',
    caption: 'Tall trunks and layered greens—shade deep enough for an unhurried pause.',
  },
  {
    src: '/images/mashpi/grove/grove-sunburst-fronds.webp',
    alt: 'Sunburst through palm fronds at Mashpi Farms',
    title: 'Sunburst fronds',
    caption: 'Rays through the crown—brief flare tamed, texture on every leaf edge.',
  },
];

export const MASHPI_GROVE_GALLERY_PHOTOS = MASHPI_GROVE_PRIMARY.map(({ src, alt }) => ({ src, alt }));