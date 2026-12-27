import { excludeMashpiImagePaths } from './mashpiExcludedSiteImages';

/** Tejasvi (canopy-villa) — interior, resort grounds, and aerial estate gallery. */

export const TEJASVI_INTERIOR_GALLERY = [
  '/images/cottages/tejasvi/tejasvi-01.jpg',
  '/images/cottages/tejasvi/tejasvi-02.jpg',
] as const;

/** Curated Mashpi resort stills (same set as /resort hero strip highlights). */
export const TEJASVI_RESORT_GROUNDS_GALLERY = [
  '/images/mashpi/graded/pergola-canopy.webp',
  '/images/mashpi/graded/cottage-walkway.webp',
  '/images/mashpi/graded/botanical-bloom.webp',
  '/images/mashpi/graded/cottage-facade.webp',
  '/images/mashpi/graded/grounds-courtyard.webp',
  '/images/mashpi/graded/blossoms-bokeh.webp',
] as const;

const TEJASVI_AERIAL_GALLERY_RAW = [
  '/images/mashpi/graded/gallery/Photo_264432_DJI_20261222125707_0143_D_JPG_6664192_0_2026122212576_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_264560_DJI_20261222130202_0151_D_JPG_6541312_0_202612221322_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_264576_DJI_20261222130204_0152_D_JPG_6512640_0_202612221324_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_264704_DJI_20261222130543_0160_D_JPG_5033984_0_2026122213544_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_264720_DJI_20261222130546_0161_D_JPG_5693440_0_2026122213546_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_264736_DJI_20261222130551_0162_D_JPG_6082560_0_2026122213552_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_264784_DJI_20261222130644_0165_D_JPG_5902336_0_2026122213644_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_264800_DJI_20261222130647_0166_D_JPG_5775360_0_2026122213646_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265072_DJI_20261222131729_0183_D_JPG_6660096_0_20261222131728_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265088_DJI_20261222131732_0184_D_JPG_6615040_0_20261222131732_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265104_DJI_20261222131737_0185_D_JPG_6848512_0_20261222131736_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265120_DJI_20261222131749_0186_D_JPG_5738496_0_20261222131748_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265136_DJI_20261222131802_0187_D_JPG_7241728_0_2026122213182_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265168_DJI_20261222131820_0189_D_JPG_6184960_0_20261222131820_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265184_DJI_20261222131831_0190_D_JPG_6656000_0_20261222131830_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265296_DJI_20261222132026_0197_D_JPG_6631424_0_20261222132026_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_266720_DJI_20261222135415_0286_D_JPG_8589312_0_20261222135416_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_266784_DJI_20261222135432_0290_D_JPG_7831552_0_20261222135432_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_266800_DJI_20261222135439_0291_D_JPG_7467008_0_20261222135440_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_266816_DJI_20261222135442_0292_D_JPG_7540736_0_20261222135442_photo_original.webp',
] as const;

export const TEJASVI_AERIAL_GALLERY = excludeMashpiImagePaths(TEJASVI_AERIAL_GALLERY_RAW);

export const TEJASVI_COTTAGE_GALLERY = [
  ...TEJASVI_INTERIOR_GALLERY,
  ...TEJASVI_RESORT_GROUNDS_GALLERY,
  ...TEJASVI_AERIAL_GALLERY,
];
