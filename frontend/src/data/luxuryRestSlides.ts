export type LuxuryRestSlide = {
  video: string;
  heading: string;
  lead?: string;
  ariaLabel: string;
};

/** Centered title block, then full-width video (alternates philosophy / story styling). */
export const LUXURY_REST_SLIDES: LuxuryRestSlide[] = [
  {
    video: '/videos/animal-farm.mov',
    heading: 'Meet the farm animals',
    lead:
      'Ducks on the path, cows in the pasture, and quiet company with the creatures that share our seven-acre homestead.',
    ariaLabel: 'Meet the farm animals at Mashpi Farms',
  },
  {
    video: '/videos/pool-edited.mov',
    heading: 'Poolside happiness',
    lead: 'Sun-warmed water, shade from the trees, and long afternoons with nowhere else to be.',
    ariaLabel: 'Poolside happiness at Mashpi Farms',
  },
  {
    video: '/videos/bonfire-night.mov',
    heading: 'Bonfire night',
    lead: 'Embers, cricket song, and slow conversation as the farm settles into the Karnataka night.',
    ariaLabel: 'Bonfire night at Mashpi Farms',
  },
  {
    video: '/videos/permaculture.mov',
    heading: 'Permaculture',
    lead: 'Walk the rows where soil, water, and canopy work together—and see how your meal begins.',
    ariaLabel: 'Discover permaculture at Mashpi Farms',
  },
  {
    video: '/videos/walkway-nature.mov',
    heading: 'Walking in nature',
    lead: 'Misted trails through woodland and farmland, paced for breath, birdsong, and noticing.',
    ariaLabel: 'Walking in nature at Mashpi Farms',
  },
];