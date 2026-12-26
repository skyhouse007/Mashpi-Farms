import { mediaUrl } from '../lib/mediaUrl';

export type LuxuryRestSlide = {
  video: string;
  heading: string;
  lead?: string;
  body: string;
  ariaLabel: string;
  /** Still behind the main video in the fanned stack. */
  stackImage: string;
  detailsHref: string;
};

export const LUXURY_REST_COPY_THEMES = ['book', 'welcome', 'book', 'welcome', 'book'] as const;
export type LuxuryRestCopyTheme = (typeof LUXURY_REST_COPY_THEMES)[number];

export function luxuryRestCopyTheme(index: number): LuxuryRestCopyTheme {
  return LUXURY_REST_COPY_THEMES[index] ?? LUXURY_REST_COPY_THEMES[0];
}

export const HOME_EXPERIENCES_SECTION_TITLE = 'Experiences';

/** Estate experience carousel — copy + fanned media stack per slide. */
export const LUXURY_REST_SLIDES: LuxuryRestSlide[] = [
  {
    video: '/videos/animal-farm.mov',
    heading: 'Meet the farm animals',
    lead:
      'Ducks on the path, cows in the pasture, and quiet company with the creatures that share our seven-acre homestead.',
    body:
      'Morning walks often begin with soft footsteps on laterite paths and the unhurried rhythm of ducks crossing ahead of you. Cows graze in open pasture while children learn gentle hellos—not a petting zoo, but a working homestead where animals are part of daily life. It is a slow, grounding counterpoint to city noise.',
    ariaLabel: 'Meet the farm animals at Mashpi Farms',
    stackImage: mediaUrl('/images/philosophy-cottage.jpg'),
    detailsHref: '/farm',
  },
  {
    video: '/videos/pool-edited.mov',
    heading: 'Poolside happiness',
    lead: 'Sun-warmed water, shade from the trees, and long afternoons with nowhere else to be.',
    body:
      'The pool sits in dappled shade with room to float, read, or watch light move across the water. Families spread towels on the lawn; couples slip out for a quiet hour before dinner. It is less resort clock than invitation—to stay until the sun drops and crickets take over.',
    ariaLabel: 'Poolside happiness at Mashpi Farms',
    stackImage: mediaUrl('/images/home-photos/pool-lounge.jpg'),
    detailsHref: '/farm',
  },
  {
    video: '/videos/bonfire-night.mov',
    heading: 'Bonfire night',
    lead: 'Embers, cricket song, and slow conversation as the farm settles into the Karnataka night.',
    body:
      'When the sky clears, we light a bonfire where guests gather without a programme—just warmth, starlight, and the smell of woodsmoke on cool air. Stories stretch longer than planned; children roast marshmallows while adults remember what unhurried evenings feel like.',
    ariaLabel: 'Bonfire night at Mashpi Farms',
    stackImage: mediaUrl('/images/brand-slideshow/brand-01-lounge.jpg'),
    detailsHref: '/farm',
  },
  {
    video: '/videos/permaculture.mov',
    heading: 'Permaculture',
    lead: 'Walk the rows where soil, water, and canopy work together—and see how your meal begins.',
    body:
      'Our growers talk you through beds, compost, and water-wise planting on a walk paced for curiosity, not lectures. See papaya and banana rows, herbs for the kitchen, and how shade and mulch keep the land productive through Karnataka seasons.',
    ariaLabel: 'Discover permaculture at Mashpi Farms',
    stackImage: mediaUrl('/images/nature-walk.jpg'),
    detailsHref: '/farm',
  },
  {
    video: '/videos/walkway-nature.mov',
    heading: 'Walking in nature',
    lead: 'Misted trails through woodland and farmland, paced for breath, birdsong, and noticing.',
    body:
      'Trails loop through woodland edges and open farmland with views into the valley when the mist lifts. Guides are optional; many guests prefer a self-paced walk with a thermos and binoculars. The point is not mileage—it is noticing colour, birdsong, and how quiet the hills can be an hour from Bengaluru.',
    ariaLabel: 'Walking in nature at Mashpi Farms',
    stackImage: mediaUrl('/images/home-photos/buddha.jpg'),
    detailsHref: '/farm',
  },
];