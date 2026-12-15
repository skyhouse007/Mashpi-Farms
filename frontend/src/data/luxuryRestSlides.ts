export type LuxuryRestSlide = {
  video: string;
  heading: string;
  ariaLabel: string;
};

/** Centered title block, then full-width video (alternates philosophy / story styling). */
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
  {
    video: '/videos/bonfire-night.mov',
    heading: 'Bonfire night',
    ariaLabel: 'Bonfire night at Mashpi Farms',
  },
  {
    video: '/videos/permaculture.mov',
    heading: 'Permaculture',
    ariaLabel: 'Discover permaculture at Mashpi Farms',
  },
  {
    video: '/videos/walkway-nature.mov',
    heading: 'Walking in nature',
    ariaLabel: 'Walking in nature at Mashpi Farms',
  },
];