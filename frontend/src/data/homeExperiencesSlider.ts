export type ExperienceSliderSlide = {
  id: string;
  title: string;
  description: string;
  /** Public path, e.g. `/videos/my-clip.mov` (uses `*-web.mp4` when present). */
  video: string;
  /** Public path, e.g. `/posters/my-clip.jpg` (not `public/posters`). */
  poster?: string;
  /** Used if poster CDN/local URL fails (e.g. not yet on ImageKit). */
  posterFallback?: string;
  link: string;
};

export const HOME_EXPERIENCES_SLIDER_TITLE = 'Experiences';

/**
 * Add slides here. Place MP4/MOV files in `public/videos/` and poster JPGs in
 * `public/posters/` (see `public/posters/README.md`).
 */
export const HOME_EXPERIENCES_SLIDES: ExperienceSliderSlide[] = [
  {
    id: 'meet-farm-animals',
    title: 'Meet the farm animals',
    description:
      'Ducks on the path, cows in the pasture, and quiet company with the creatures that share our seven-acre homestead.',
    video: '/videos/animal-farm.mov',
    poster: '/posters/meet-farm-animals.jpg',
    posterFallback: '/images/philosophy-cottage.jpg',
    link: '/farm',
  },
  {
    id: 'bonfire-night',
    title: 'Bonfire night',
    description:
      'Embers, cricket song, and slow conversation as the farm settles into the Karnataka night.',
    video: '/videos/bonfire-night.mov',
    poster: '/posters/bonfire-night.jpg',
    posterFallback: '/images/brand-slideshow/brand-01-lounge.jpg',
    link: '/farm',
  },
  {
    id: 'permaculture',
    title: 'Permaculture',
    description:
      'Walk the rows where soil, water, and canopy work together—and see how your meal begins.',
    video: '/videos/permaculture.mov',
    poster: '/posters/permaculture.jpg',
    posterFallback: '/images/nature-walk.jpg',
    link: '/farm',
  },
  {
    id: 'organic-farm-walk',
    title: 'Organic Farm Walk',
    description:
      'Follow laterite paths through papaya rows, kitchen gardens, and shaded woodland with a grower who explains how meals begin in the soil.',
    video: '/videos/walkway-nature.mov',
    poster: '/posters/organic-farm-walk.jpg',
    posterFallback: '/images/nature-walk.jpg',
    link: '/farm',
  },
];