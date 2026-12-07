import type { Cottage } from '../types';

/** Shared amenities listed on every cottage detail page. */
export const COTTAGE_AMENITIES = [
  'Swing',
  'Pool access',
  'Breakfast included',
  'Walking trails',
  'Board games',
] as const;

/** Offline / no-API preview data — mirrors backend seed. */
export const COTTAGES_FALLBACK: Cottage[] = [
  {
    _id: 'fallback-lake',
    slug: 'lake-house',
    name: 'The Glass Cottage',
    tagline: '1 BHK · Landscape on every side',
    description:
      'A one-bedroom cottage at the top of the farm, with full glass walls—wake with the landscape all around you.',
    longDescription:
      'The Glass Cottage is perched where the farm opens wide. Floor-to-ceiling glass brings the canopy and sky into the room; reclaimed wood and local linens keep the space grounded. Ideal for couples and solo resets, with farm breakfast and walking trails included.',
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
    name: 'The Green Cottage',
    tagline: '1 BHK · Lawn, tea, and long conversations',
    description:
      'A one-bedroom cottage that opens onto a lush lawn—for slow tea, barefoot mornings, and unhurried time near Bangalore.',
    longDescription:
      'The Green Cottage sits beside open lawn and gardens. Cross-ventilation keeps summers comfortable; a yoga deck and permaculture paths are steps from your door—ideal for digital-detox weekends under two hours from the city.',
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
    name: 'The Family Cottage',
    tagline: '2 BHK · Room for quiet, shared',
    description:
      'A two-bedroom cottage for those who like their quiet shared—twin bedrooms, shared living, and deck space near Bangalore.',
    longDescription:
      'The Family Cottage is Mashpi’s spacious two-bedroom stay: room for parents, children, or friends without giving up the calm of the farm. Locally sourced teak and stone, filtered morning light, and organic farm-to-table dining on request.',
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