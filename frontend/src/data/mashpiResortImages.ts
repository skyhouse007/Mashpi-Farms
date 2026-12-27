import { withMashpiGraded } from './mashpiGradedSrc';

/** Color-graded stills from on-property resort footage (public/images/mashpi/). */

export type MashpiResortSection = {
  src: string;
  alt: string;
  eyebrow: string;
  title: string;
  body: string;
};

export const MASHPI_RESORT_HERO = {
  src: '/images/mashpi/hero-archway.webp',
  alt: 'Stone archway and bougainvillea leading into Mashpi Farms resort grounds',
};

export const MASHPI_RESORT_SECTIONS: MashpiResortSection[] = [
  {
    src: '/images/mashpi/cottage-facade.webp',
    alt: 'Cottage façade with wooden roof and flowering vines at Mashpi Farms',
    eyebrow: 'Architecture',
    title: 'Cottages wrapped in green',
    body:
      'Each residence sits under a wooden canopy and blooming vines—private, airy, and framed by the estate’s tropical garden.',
  },
  {
    src: '/images/mashpi/grounds-courtyard.webp',
    alt: 'Courtyard lawn, palms, and open sky at Mashpi Farms',
    eyebrow: 'Grounds',
    title: 'Room to wander',
    body:
      'Lawns open between cottage clusters; palms throw long shadows by midday and fireflies by night. Nothing competes with the quiet.',
  },
  {
    src: '/images/mashpi/blossoms-bokeh.webp',
    alt: 'Pink blossoms in soft focus along a garden path at Mashpi Farms',
    eyebrow: 'Season',
    title: 'Bloom on every edge',
    body:
      'Bougainvillea and seasonal flowers line paths and pergolas—color you notice on a slow walk back from the pool or farm tour.',
  },
  {
    src: '/images/mashpi/botanical-detail.webp',
    alt: 'Close-up of tropical leaves and petals in Mashpi’s botanical garden',
    eyebrow: 'Detail',
    title: 'Botanical abundance',
    body:
      'The estate is planted for texture and scent: glossy leaves, trailing vines, and pockets of shade where afternoons naturally slow down.',
  },
];

/** Batch from C0467 / C0500 / C0513 footage (Dec 2026). */
export const MASHPI_RESORT_LATEST = [
  {
    src: '/images/mashpi/pergola-canopy.webp',
    alt: 'Wooden pergola and flowering canopy over the lawn at Mashpi Farms',
  },
  {
    src: '/images/mashpi/cottage-walkway.webp',
    alt: 'Walkway between cottages framed by tropical plants at Mashpi Farms',
  },
  {
    src: '/images/mashpi/botanical-bloom.webp',
    alt: 'Botanical blooms and greenery along the garden at Mashpi Farms',
  },
  {
    src: '/images/mashpi/lawn-gazebo.webp',
    alt: 'Open lawn and gazebo under palms at Mashpi Farms',
  },
] as const;

export const MASHPI_RESORT_EXTRAS = [
  { src: '/images/mashpi/extras/vines-texture.webp', alt: 'Flowering vines on a cottage wall at Mashpi Farms' },
  { src: '/images/mashpi/extras/driveway-tunnel.webp', alt: 'Tree-lined driveway tunnel leading to Mashpi Farms' },
  { src: '/images/mashpi/extras/floral-canopy.webp', alt: 'Floral canopy over a garden walkway at Mashpi Farms' },
  { src: '/images/mashpi/extras/vine-curtain.webp', alt: 'Curtain of vines along a resort path at Mashpi Farms' },
  { src: '/images/mashpi/extras/pergola-overview.webp', alt: 'Pergola and lawn overview at Mashpi Farms resort' },
] as const;

/** Curated resort stills for hero viewers (no `/extras/` backups). */
export const MASHPI_RESORT_PUBLISHED_STILLS = [
  ...MASHPI_RESORT_LATEST,
  { src: MASHPI_RESORT_HERO.src, alt: MASHPI_RESORT_HERO.alt },
  ...MASHPI_RESORT_SECTIONS.map(({ src, alt }) => ({ src, alt })),
];

/** All graded resort stills including extras (pipeline / internal only). */
export const MASHPI_RESORT_ALL_PHOTOS = [
  ...MASHPI_RESORT_PUBLISHED_STILLS,
  ...MASHPI_RESORT_EXTRAS.map(({ src, alt }) => ({ src, alt })),
];

/** @deprecated Prefer brand stills in `homePhotos`; published mashpi set is for resort viewer only. */
export const MASHPI_GALLERY_PHOTOS = withMashpiGraded(MASHPI_RESORT_PUBLISHED_STILLS);