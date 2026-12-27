/** Farm & animal experiences — graded under /images/mashpi/farm/. */

export type MashpiFarmCard = {
  src: string;
  alt: string;
  title: string;
  caption: string;
};

export const MASHPI_FARM_PRIMARY: MashpiFarmCard[] = [
  {
    src: '/images/mashpi/farm/farm-ducks-walk.webp',
    alt: 'Ducks walking on the farm path at Mashpi Farms',
    title: 'Ducks on the path',
    caption: 'Resident ducks patrol the red-clay lanes—part of the daily rhythm of the estate.',
  },
  {
    src: '/images/mashpi/farm/farm-rooster-profile.webp',
    alt: 'Rooster profile portrait at Mashpi Farms animal sanctuary',
    title: 'Rooster profile',
    caption: 'Bold plumage and sharp gaze—meet the farm’s early-morning alarm clock.',
  },
  {
    src: '/images/mashpi/farm/farm-cow-portrait.webp',
    alt: 'Cow portrait in the farm paddock at Mashpi Farms',
    title: 'Cow portrait',
    caption: 'Gentle faces in open pasture—kids and adults love the afternoon meet-and-greet.',
  },
  {
    src: '/images/mashpi/farm/farm-sheep-lambs.webp',
    alt: 'Sheep and lambs on the farm at Mashpi Farms',
    title: 'Sheep & lambs',
    caption: 'Woolly residents grazing in shade—soft highlights and red earth underfoot.',
  },
];

export const MASHPI_FARM_EXTRAS = [
  {
    src: '/images/mashpi/farm/farm-ducks-lineup.webp',
    alt: 'Line of ducks along the farm enclosure at Mashpi Farms',
  },
] as const;

export const MASHPI_FARM_GALLERY_PHOTOS = MASHPI_FARM_PRIMARY.map(({ src, alt }) => ({ src, alt }));