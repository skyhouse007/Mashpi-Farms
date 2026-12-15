export type LuxuryRestSlide = {
  video: string;
  heading: string;
  ariaLabel: string;
};

/** Left: video — right panel heading updates per slide. */
export const LUXURY_REST_SLIDES: LuxuryRestSlide[] = [
  {
    video: '/videos/animal-farm.mov',
    heading: 'Meet the farm animals',
    ariaLabel: 'Meet the farm animals at Mashpi Farms',
  },
  {
    video: '/videos/pool-edited.mov',
    heading: 'Poolside happiness',
    ariaLabel: 'Poolside happiness at Mashpi Farms',
  },
];