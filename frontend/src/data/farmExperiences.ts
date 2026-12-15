import { mediaUrl } from '../lib/mediaUrl';

export type FarmExperience = {
  slug: string;
  title: string;
  tagline: string;
  cardTeaser: string;
  heroImage: string;
  intro: string;
  body: string[];
  highlights: string[];
  idealFor: string[];
  whatsappTopic: string;
};

export const FARM_EXPERIENCES: FarmExperience[] = [
  {
    slug: 'bonfire-evenings',
    title: 'Bonfire evenings',
    tagline: 'Stars, embers, and quiet conversation under the Karnataka sky.',
    cardTeaser: 'Gather around the fire as the farm settles into night—music optional, phones discouraged.',
    heroImage: mediaUrl('/images/experiences/bonfire-evenings.jpg'),
    intro:
      'When the heat of the day lifts, we light the bonfire pit in a sheltered corner of the estate. It is slow hospitality: warm drinks, local snacks, and the kind of evening you remember because nothing was rushed.',
    body: [
      'Bonfire evenings are curated for small groups staying on the farm or visiting for a private celebration. We provide seating, firewood, and basic safety support; you bring stories, guitars, and stargazing patience.',
      'Weather permitting, evenings run from sunset for about three hours. We keep lighting low so the Milky Way above Bommasettihalli still has room to shine.',
    ],
    highlights: [
      'Dedicated fire pit away from cottages',
      'Seasonal farm snacks and hot refreshments on request',
      'Acoustic-friendly; no amplified DJ setups',
      'Stargazing orientation when skies are clear',
    ],
    idealFor: ['Families', 'Friends reunions', 'Small team offsites', 'Anniversary dinners'],
    whatsappTopic: 'bonfire evening at Mashpi Farms',
  },
  {
    slug: 'discover-permaculture',
    title: 'Discover permaculture',
    tagline: 'Walk the land with people who read the soil.',
    cardTeaser: 'See how water, compost, and canopy work together on a living regenerative farm.',
    heroImage: mediaUrl('/images/experiences/discover-permaculture.jpg'),
    intro:
      'Mashpi is not a showcase farm behind a rope—it is a working landscape. Permaculture here means observing monsoon rhythms, planting for biodiversity, and returning nutrients to the ground that feeds our kitchens and guests.',
    body: [
      'Guided walks cover contour thinking, native species, kitchen-garden cycles, and how we reduce waste on site. You will touch papaya rows, smell wet red earth after irrigation, and understand why shade is infrastructure.',
      'Visits can be gentle one-hour orientations or half-day immersions for students, founders, and curious families. We tailor depth to your group.',
    ],
    highlights: [
      'Guided soil-to-canopy walk',
      'Compost, water, and shade strategies explained on-site',
      'Seasonal planting calendar overview',
      'Optional farm-to-table lunch pairing',
    ],
    idealFor: ['School & college groups', 'CSR & sustainability teams', 'Home gardeners', 'Slow travellers'],
    whatsappTopic: 'permaculture walk at Mashpi Farms',
  },
  {
    slug: 'intimate-weddings',
    title: 'Intimate weddings',
    tagline: 'Vows surrounded by green—not glitter.',
    cardTeaser: 'Micro-weddings and blessings for couples who want nature, not noise.',
    heroImage: mediaUrl('/images/experiences/intimate-weddings.jpg'),
    intro:
      'Mashpi hosts a limited number of intimate weddings each year. Picture mandap or ceremony lawn framed by trees, guest lists you actually know, and overnight stays so the celebration breathes across a weekend.',
    body: [
      'We help you shape flow: welcome dinner, morning rituals, ceremony, and a moonlit dinner. Catering can highlight estate produce; décor stays elegant and low-impact.',
      'Capacity depends on season and cottage availability—we will share honest numbers before you book dates.',
    ],
    highlights: [
      'Ceremony lawns and cottage stays for wedding parties',
      'On-site coordination partner introductions',
      'Farm-forward catering options',
      'Quiet hours policy to honour neighbours and wildlife',
    ],
    idealFor: ['Micro-weddings', 'Vow renewals', 'Destination families', 'Intimate Hindu & civil ceremonies'],
    whatsappTopic: 'intimate wedding at Mashpi Farms',
  },
  {
    slug: 'photoshoot-location',
    title: 'Photoshoot location',
    tagline: 'Light, linen, and long horizons.',
    cardTeaser: 'Editorial farmland, pool lines, and forest edges—an hour from Bengaluru.',
    heroImage: mediaUrl('/images/experiences/photoshoot-location.jpg'),
    intro:
      'Fashion, pre-wedding, lifestyle, and brand teams choose Mashpi for honest texture: laterite paths, glass cottage reflections, papaya rows, and golden-hour lawns without urban clutter.',
    body: [
      'Shoots are scheduled in time blocks with clear zones so guests and creators do not overlap uncomfortably. Power and changing space can be arranged with notice.',
      'Share mood boards and crew size—we will quote location fees and rules for drones, generators, and wardrobe changes.',
    ],
    highlights: [
      'Multiple backdrops within one estate',
      'Golden-hour lawn and pool architecture',
      'Glass cottage interiors by request',
      'On-site contact for location logistics',
    ],
    idealFor: ['Pre-wedding shoots', 'Fashion editorials', 'Brand campaigns', 'Creator weekends'],
    whatsappTopic: 'photoshoot location hire at Mashpi',
  },
  {
    slug: 'outdoor-lawns-events',
    title: 'Outdoor lawns for special events',
    tagline: 'Milestone dinners, launches, and gatherings with room to breathe.',
    cardTeaser: 'Host product launches, reunions, or milestone dinners on manicured open lawns.',
    heroImage: mediaUrl('/images/experiences/outdoor-lawns-events.jpg'),
    intro:
      'Our lawns are shaped for tables under sky—corporate breakfasts, alumni meets, memorial lunches, and fundraiser dinners that deserve more than a hotel ballroom.',
    body: [
      'Layouts include theatre, banquet, or cocktail-style with marquee options in monsoon. AV and catering partners are welcome; we coordinate power access and guest parking.',
      'Multi-hour and full-day packages can include cottage holds for VIP guests travelling from Bengaluru.',
    ],
    highlights: [
      'Flexible seating for dozens to low hundreds (seasonal)',
      'Marquee & rain-plan support',
      'Parking and guest flow planning',
      'Cottage blocks for overnight VIPs',
    ],
    idealFor: ['Corporate offsites', 'Alumni meets', 'NGO fundraisers', 'Memorial gatherings'],
    whatsappTopic: 'outdoor lawn event at Mashpi Farms',
  },
  {
    slug: 'birthday-on-the-farm',
    title: 'Birthday on the farm',
    tagline: 'Cake, mud, and memories that smell like rain.',
    cardTeaser: 'Celebrations with farm walks, pool time, and bonfire options for all ages.',
    heroImage: mediaUrl('/images/experiences/birthday-on-the-farm.jpg'),
    intro:
      'Swap mall parties for barefoot lawn games, animal hellos, and a table long enough for every cousin. We help parents keep it joyful without becoming event managers.',
    body: [
      'Packages can include decorated pavilion corners, farm activity slots, and kid-safe pool hours. BYO cake or farm kitchen dessert platters—tell us dietary needs early.',
      'For milestone birthdays (40th, 60th, etc.) we combine lawn dinner, acoustic music, and cottage stays so no one drives home tired.',
    ],
    highlights: [
      'Lawn games & farm activity slots',
      'Pool access windows for families',
      'Optional bonfire add-on',
      'Cottage stays for out-of-town guests',
    ],
    idealFor: ['Kids birthdays', 'Family milestones', 'Surprise celebrations', 'Weekend house parties'],
    whatsappTopic: 'birthday celebration on the farm',
  },
  {
    slug: 'meet-the-animals',
    title: 'Meet the farm animals',
    tagline: 'Hooves, feathers, and honest farm life.',
    cardTeaser: 'Friendly introductions to the creatures that share the estate—with respect and calm.',
    heroImage: mediaUrl('/images/experiences/meet-the-animals.jpg'),
    intro:
      'Children and adults alike light up when they meet animals in context—not a petting zoo, but a working farm where every creature has a role. We introduce feeding routines, shelter design, and why gentleness matters.',
    body: [
      'Depending on season you may meet grazing friends, barnyard residents, and birds that keep pests in balance. Hand-washing and quiet voices keep everyone safe, animals included.',
      'Animal encounters are always supervised. If you are travelling with little ones, let us know ages so we pace the visit thoughtfully.',
    ],
    highlights: [
      'Supervised, small-group encounters',
      'Learn feeding times and animal welfare basics',
      'Photo moments without stressing livestock',
      'Combine with a short nature walk',
    ],
    idealFor: ['Families with children', 'Weekend learners', 'Photographers documenting farm life'],
    whatsappTopic: 'meeting the farm animals at Mashpi',
  },
];

export function getExperienceBySlug(slug: string): FarmExperience | undefined {
  return FARM_EXPERIENCES.find((e) => e.slug === slug);
}