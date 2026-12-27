/** Image path markers excluded from all public site UI (viewer, sliders, cottage tours). */
export const MASHPI_EXCLUDED_IMAGE_MARKERS = [
  'pool-steps-lounger',
  'pool-lounger-garden',
  'pond-ducks-reflection',
  'pond-ducks-stalks-alt',
  'pond-rock-waterfall',
  'sanctuary-buddha-hero',
  'cottage-shaded-path',
  'rooster-profile-light',
  'ducks-palm-frame',
  'flock-guinea-backup',
  'Photo_262928_DJI',
  'Photo_262944_DJI',
  'Photo_262992_DJI',
  'Photo_263008_DJI',
  'Photo_263024_DJI',
  'Photo_263184_DJI',
  'Photo_263200_DJI',
  'Photo_263232_DJI',
  'Photo_263824_DJI',
  'Photo_264320_DJI',
  'Photo_264368_DJI',
  'Photo_264384_DJI',
  'Photo_264416_DJI',
  'Photo_264592_DJI',
  'Photo_264816_DJI',
  'Photo_268336_DJI',
  'Photo_268448_DJI',
  'Photo_265472_DJI',
  'Photo_265552_DJI',
  'Photo_265568_DJI',
  '/cottages/mauna/',
] as const;

export function isMashpiExcludedImageSrc(src: string): boolean {
  return MASHPI_EXCLUDED_IMAGE_MARKERS.some((marker) => src.includes(marker));
}

export function excludeMashpiImagePaths<const T extends readonly string[]>(
  paths: T,
): Exclude<T[number], never>[] {
  return paths.filter((p) => !isMashpiExcludedImageSrc(p)) as Exclude<T[number], never>[];
}