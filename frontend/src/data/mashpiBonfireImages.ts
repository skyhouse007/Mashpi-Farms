/** Bonfire & firepit stills — graded under /images/mashpi/bonfire/. */

export type MashpiBonfireCard = {
  src: string;
  alt: string;
  title: string;
  caption: string;
};

export const MASHPI_BONFIRE_PRIMARY: MashpiBonfireCard[] = [
  {
    src: '/images/mashpi/bonfire/bonfire-hero.webp',
    alt: 'Evening bonfire with palms silhouetted at Mashpi Farms',
    title: 'Bonfire evenings',
    caption: 'White-hot cores pulled down so flame detail holds; palms and stone rim stay legible in the dark.',
  },
  {
    src: '/images/mashpi/bonfire/bonfire-plume-mood.webp',
    alt: 'Smoke plume rising from the Mashpi Farms bonfire',
    title: 'Smoke & ember',
    caption: 'Warm ember tones without neon reds—subtle contrast on the rising plume.',
  },
  {
    src: '/images/mashpi/bonfire/bonfire-palms-wide.webp',
    alt: 'Wide view of the bonfire circle framed by palms at Mashpi Farms',
    title: 'Palms & fire ring',
    caption: 'Alternate wide angle—ground texture and fronds lifted gently from shadow.',
  },
  {
    src: '/images/mashpi/bonfire/firepit-daytime-backup.webp',
    alt: 'Daytime fire pit and seating at Mashpi Farms',
    title: 'Fire pit by day',
    caption: 'Backup daytime frame—balanced warmth without harsh deck glare.',
  },
];

export const MASHPI_BONFIRE_GALLERY_PHOTOS = MASHPI_BONFIRE_PRIMARY.map(({ src, alt }) => ({ src, alt }));