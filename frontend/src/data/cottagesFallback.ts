import type { Cottage } from '../types';
import { mediaUrl } from '../lib/mediaUrl';

/** Shared amenities listed on every cottage detail page. */
export const COTTAGE_AMENITIES = [
  'Swing',
  'Pool access',
  'Breakfast included',
  'Walking trails',
  'Board games',
] as const;

const KANNADA_BY_NAME: Record<string, string> = {
  Mauna: 'ಮೌನ',
  Aranya: 'ಅರಣ್ಯ',
  Tejasvi: 'ತೇಜಸ್ವಿ',
};

export function cottageDisplayName(cottage: { name: string; nameKannada?: string }) {
  const kn = cottage.nameKannada?.trim() || KANNADA_BY_NAME[cottage.name];
  return kn ? `${cottage.name} (${kn})` : cottage.name;
}

/** Single flowing block — no blank-line gaps from seed longDescription newlines. */
export function cottageProseText(text: string) {
  return text
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .join(' ');
}

/** Hero image first, then gallery — no duplicate URLs. */
export function cottagePhotoUrls(cottage: { heroImage?: string; gallery?: string[] }) {
  const seen = new Set<string>();
  const urls: string[] = [];
  for (const src of [cottage.heroImage, ...(cottage.gallery ?? [])]) {
    if (!src || seen.has(src)) continue;
    seen.add(src);
    urls.push(mediaUrl(src));
  }
  return urls;
}

const DEFAULT_COTTAGE_HERO_VIDEO = '/videos/glass-cottage.mov';

const COTTAGE_HERO_VIDEO_BY_SLUG: Record<string, string> = {
  'earth-cottage': '/videos/cottage-01-web.mov',
  'lake-house': '/videos/glass-cottage.mov',
  'canopy-villa': '/videos/glass-cottage.mov',
};

/** Hero video on cottage detail + home showcase carousel. */
export function cottageHeroVideoPath(slug: string): string {
  return COTTAGE_HERO_VIDEO_BY_SLUG[slug] ?? DEFAULT_COTTAGE_HERO_VIDEO;
}

/** Offline / no-API preview data — mirrors backend seed. */
export const COTTAGES_FALLBACK: Cottage[] = [
  {
    _id: 'fallback-lake',
    slug: 'lake-house',
    name: 'Mauna',
    nameKannada: 'ಮೌನ',
    tagline: '1 BHK · Landscape on every side',
    description:
      'A one-bedroom cottage at the top of the farm, with full glass walls—wake with the landscape all around you.',
    longDescription: `Mauna means silence, not an empty one but the kind that fills you up. Set within Mashpi Farms, Mauna is your quiet corner of nature, where nothing asks for your attention and everything gently earns it.

Wake to birdsong, enjoy farm-fresh organic meals, read, reflect, or simply sit with the trees and let your thoughts settle.

Mauna: where silence speaks.`,
    heroImage: '/hero/slide-4.jpg',
    gallery: [
      '/hero/slide-4.jpg',
      '/hero/slide-2.jpg',
      '/images/pool.jpg',
    ],
    amenities: [...COTTAGE_AMENITIES],
    maxGuests: 2,
    bedrooms: 1,
    pricePerNight: 11999,
    checkInTime: '14:00',
    checkOutTime: '10:30',
    faqs: [
      {
        question: 'Is there privacy with all the glass?',
        answer:
          'The cottage sits at the top of the farm with thoughtful screening and curtains for evenings. Views open to canopy and fields, not neighbouring homes.',
        order: 1,
      },
      {
        question: 'What is included in the nightly rate?',
        answer:
          'Accommodation, daily housekeeping, farm breakfast, Wi‑Fi, and access to walking trails.',
        order: 2,
      },
      {
        question: 'What meals are available?',
        answer: 'Farm breakfast is included; lunch and dinner menus feature produce from Mashpi gardens.',
        order: 3,
      },
    ],
  },
  {
    _id: 'fallback-earth',
    slug: 'earth-cottage',
    name: 'Aranya',
    nameKannada: 'ಅರಣ್ಯ',
    tagline: '1 BHK · Lawn, tea, and long conversations',
    description:
      'A one-bedroom cottage that opens onto a lush lawn—for slow tea, barefoot mornings, and unhurried time near Bangalore.',
    longDescription: `Tucked within the greenery of Mashpi Farms, Aranya is your private corner of calm. Wake to birdsong, step out into fresh air and open space, and let the day unfold slowly.

Enjoy farm-fresh organic meals, take a dip in the pool, play a board game, or simply sit among the trees and do nothing at all.

Aranya: your home in the heart of nature.`,
    heroImage: '/hero/slide-3.jpg',
    gallery: [
      '/hero/slide-3.jpg',
      '/images/philosophy-cottage.jpg',
      '/images/nature-walk.jpg',
    ],
    amenities: [...COTTAGE_AMENITIES],
    maxGuests: 2,
    bedrooms: 1,
    pricePerNight: 14999,
    checkInTime: '15:00',
    checkOutTime: '11:00',
    faqs: [
      {
        question: 'Is air conditioning available?',
        answer:
          'The cottage is passively cooled with cross-ventilation and optional quiet ceiling fans. AC is available in the bedroom upon request.',
        order: 1,
      },
      {
        question: 'Are pets allowed?',
        answer: 'We welcome well-behaved dogs on a leash in outdoor areas. A cleaning fee applies.',
        order: 2,
      },
      {
        question: 'Can I join farm activities?',
        answer:
          'Daily farm tours, seed-saving workshops, and seasonal harvests are complimentary for guests.',
        order: 3,
      },
    ],
  },
  {
    _id: 'fallback-canopy',
    slug: 'canopy-villa',
    name: 'Tejasvi',
    nameKannada: 'ತೇಜಸ್ವಿ',
    tagline: '2 BHK · Room for quiet, shared',
    description:
      'A two-bedroom cottage for those who like their quiet shared—twin bedrooms, shared living, and deck space near Bangalore.',
    longDescription: `Tejasvi means radiant, and that is how your days here are meant to feel. Set within Mashpi Farms, Tejasvi is your bright corner of nature, made for slow mornings, golden evenings and a fresh spark of energy.

Wake to birdsong, enjoy farm-fresh organic meals, take a dip in the pool, or sit back and watch the light move across the trees.

Tejasvi: come rest, leave glowing.`,
    heroImage: '/images/family-cottage.png',
    gallery: [
      '/images/family-cottage.png',
      '/hero/slide-2.jpg',
      '/images/pool.jpg',
    ],
    amenities: [...COTTAGE_AMENITIES],
    maxGuests: 4,
    bedrooms: 2,
    pricePerNight: 10999,
    checkInTime: '14:00',
    checkOutTime: '11:00',
    faqs: [
      {
        question: 'Is the cottage child-friendly?',
        answer:
          'Yes. We provide cribs, child-safe pool fencing on request, and nature walks suited for ages 6+.',
        order: 1,
      },
      {
        question: 'What is included in the nightly rate?',
        answer:
          'Accommodation, daily housekeeping, farm breakfast, high-speed Wi‑Fi, and access to walking trails.',
        order: 2,
      },
      {
        question: 'Can we arrange private dining?',
        answer:
          'Our chef prepares seasonal menus from the Mashpi farm. Book 24 hours ahead for tasting menus or barbecue nights.',
        order: 3,
      },
      {
        question: 'How far from Bangalore airport?',
        answer: 'Approximately 75 km—about 90 minutes via scenic routes. Private transfers can be arranged.',
        order: 4,
      },
    ],
  },
];

export function getCottageBySlug(slug: string): Cottage | undefined {
  return COTTAGES_FALLBACK.find((c) => c.slug === slug);
}

export function bhkLabel(bedrooms: number) {
  return bedrooms >= 2 ? '2 BHK' : '1 BHK';
}