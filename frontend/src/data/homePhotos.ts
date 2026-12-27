export type HomePhoto = {
  src: string;
  alt: string;
};

export const HOME_GALLERY_TITLE = 'Gallery';

/** Uniform tile width (px); heights vary for the staggered row. */
export const HOME_PHOTO_TILE_WIDTH = 300;

/** Tile heights (px) — cycles if more photos than slots. */
export const HOME_PHOTO_TILE_HEIGHTS = [420, 520, 355, 460, 405, 355, 535, 440, 385, 370, 470];

export const HOME_PHOTOS: HomePhoto[] = [
  {
    src: '/images/brand-slideshow/brand-01-lounge.jpg',
    alt: 'Farm store and lounge shelves at Mashpi Farms',
  },
  {
    src: '/images/brand-slideshow/brand-02-bedroom.jpg',
    alt: 'Dining hall with wooden beams and lanterns at Mashpi Farms',
  },
  {
    src: '/images/philosophy-cottage.jpg',
    alt: 'Cottage exterior nestled in greenery at Mashpi Farms',
  },
  {
    src: '/images/brand-slideshow/brand-06-cottage.jpg',
    alt: 'Aerial view of cottages among the trees at Mashpi Farms',
  },
  {
    src: '/images/nature-walk.jpg',
    alt: 'Guests walking a hillside trail near Mashpi Farms',
  },
  {
    src: '/images/brand-slideshow/brand-06-pool-mural.jpg',
    alt: 'Poolside bar at dusk at Mashpi Farms',
  },
  {
    src: '/images/brand-slideshow/brand-04-pool.jpg',
    alt: 'Main dining pavilion interior at Mashpi Farms',
  },
  {
    src: '/images/home-photos/glass-bedroom.jpg',
    alt: 'Sunlit glass-walled cottage bedroom at Mashpi Farms',
  },
  {
    src: '/images/location-lawn.jpg',
    alt: 'Misty hills view from the farm',
  },
  {
    src: '/images/home-photos/pool-lounge.jpg',
    alt: 'Pool lounge and recreation space at Mashpi Farms',
  },
  {
    src: '/images/home-photos/buddha.jpg',
    alt: 'Buddha statue in the garden at Mashpi Farms',
  },
];

export function resolveHomeGalleryPhotos(photos: HomePhoto[] | undefined | null): HomePhoto[] {
  const filtered = (photos ?? []).filter((p) => typeof p.src === 'string' && p.src.trim().length > 0);
  return filtered.length > 0 ? filtered : HOME_PHOTOS;
}