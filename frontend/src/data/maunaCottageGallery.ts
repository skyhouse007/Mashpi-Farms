import { excludeMashpiImagePaths } from './mashpiExcludedSiteImages';

/** Mauna (lake-house) — aerial estate gallery (interior JPGs withheld from public UI). */

export const MAUNA_INTERIOR_GALLERY = [] as const;

const MAUNA_AERIAL_GALLERY_RAW = [
  '/images/mashpi/graded/gallery/Photo_265072_DJI_20261222131729_0183_D_JPG_6660096_0_20261222131728_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265088_DJI_20261222131732_0184_D_JPG_6615040_0_20261222131732_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265104_DJI_20261222131737_0185_D_JPG_6848512_0_20261222131736_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265120_DJI_20261222131749_0186_D_JPG_5738496_0_20261222131748_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265136_DJI_20261222131802_0187_D_JPG_7241728_0_2026122213182_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265168_DJI_20261222131820_0189_D_JPG_6184960_0_20261222131820_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265184_DJI_20261222131831_0190_D_JPG_6656000_0_20261222131830_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265200_DJI_20261222131852_0191_D_JPG_5795840_0_20261222131852_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265216_DJI_20261222131943_0192_D_JPG_5607424_0_20261222131942_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265232_DJI_20261222131946_0193_D_JPG_6135808_0_20261222131946_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265248_DJI_20261222131956_0194_D_JPG_5238784_0_20261222131956_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265280_DJI_20261222132014_0196_D_JPG_7000064_0_20261222132014_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265296_DJI_20261222132026_0197_D_JPG_6631424_0_20261222132026_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265312_DJI_20261222132027_0198_D_JPG_6594560_0_20261222132028_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265328_DJI_20261222132045_0199_D_JPG_6197248_0_20261222132044_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265344_DJI_20261222132049_0200_D_JPG_7016448_0_20261222132048_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265360_DJI_20261222132053_0201_D_JPG_6402048_0_20261222132052_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265376_DJI_20261222132058_0202_D_JPG_6426624_0_20261222132058_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265392_DJI_20261222132104_0203_D_JPG_4456448_0_2026122213214_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265408_DJI_20261222132113_0204_D_JPG_5361664_0_20261222132112_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265424_DJI_20261222132123_0205_D_JPG_5165056_0_20261222132124_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265440_DJI_20261222132125_0206_D_JPG_5611520_0_20261222132124_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265456_DJI_20261222132137_0207_D_JPG_6348800_0_20261222132136_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265472_DJI_20261222132138_0208_D_JPG_6340608_0_20261222132138_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265488_DJI_20261222132321_0209_D_JPG_4849664_0_20261222132320_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265536_DJI_20261222132522_0212_D_JPG_5791744_0_20261222132522_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265552_DJI_20261222132603_0213_D_JPG_5246976_0_2026122213264_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265568_DJI_20261222132616_0214_D_JPG_5488640_0_20261222132616_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265584_DJI_20261222132627_0215_D_JPG_6402048_0_20261222132628_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265616_DJI_20261222132651_0217_D_JPG_6266880_0_20261222132652_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265632_DJI_20261222132706_0218_D_JPG_6205440_0_2026122213276_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265648_DJI_20261222132716_0219_D_JPG_8949760_0_20261222132716_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265664_DJI_20261222132723_0220_D_JPG_6172672_0_20261222132722_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265680_DJI_20261222132729_0221_D_JPG_5242880_0_20261222132728_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265792_DJI_20261222133052_0228_D_JPG_7602176_0_20261222133052_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265808_DJI_20261222133055_0229_D_JPG_7393280_0_20261222133054_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265824_DJI_20261222133105_0230_D_JPG_7368704_0_2026122213316_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265840_DJI_20261222133111_0231_D_JPG_6512640_0_20261222133110_photo_original.webp',
  '/images/mashpi/graded/gallery/Photo_265856_DJI_20261222133115_0232_D_JPG_6393856_0_20261222133114_photo_original.webp',
] as const;

export const MAUNA_AERIAL_GALLERY = excludeMashpiImagePaths(MAUNA_AERIAL_GALLERY_RAW);

export const MAUNA_COTTAGE_GALLERY = excludeMashpiImagePaths([
  ...MAUNA_INTERIOR_GALLERY,
  ...MAUNA_AERIAL_GALLERY_RAW,
]);
