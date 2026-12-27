import type { Cottage } from '../types';
import { imageKitPlaybackVideoUrl, videoWebPath } from '../lib/mediaUrl';
import { ARANYA_COTTAGE_GALLERY } from './aranyaCottageGallery';
import { MAUNA_COTTAGE_GALLERY } from './maunaCottageGallery';
import { TEJASVI_COTTAGE_GALLERY } from './tejasviCottageGallery';
import { cottagePropertyAmenityPreviewLabels } from './cottagePropertyAmenities';
import {
  canonicalCottageGalleryPath,
  refineCottageGalleryForDisplay,
} from './cottageGalleryDedupe';
import { isMashpiExcludedImageSrc } from './mashpiExcludedSiteImages';
import { mashpiGradedSrc } from './mashpiGradedSrc';

/** Farm experiences shown in the amenities video slideshow (and guest highlights). */
export const COTTAGE_AMENITIES = [
  'Farm animal tour',
  'Swimming pool',
  '5 acres farm tour',
  'Walking trails',
  'Bonfire',
] as const;

const HOTEL_STYLE_AMENITIES = [
  'Free wifi',
  'Swimming pool',
  'Room service',
  'Free parking',
  'Daily housekeeping',
] as const;

/** Old API/seed labels → current amenity copy. */
const AMENITY_LABEL_ALIASES: Record<string, (typeof COTTAGE_AMENITIES)[number]> = {
  Swing: 'Farm animal tour',
  'Pool access': 'Swimming pool',
  'Breakfast included': '5 acres farm tour',
  'Board games': 'Bonfire',
  'Free wifi': 'Farm animal tour',
  'Room service': '5 acres farm tour',
  'Free parking': 'Walking trails',
  'Daily housekeeping': 'Bonfire',
};

export function normalizeCottageAmenities(amenities?: string[]): (typeof COTTAGE_AMENITIES)[number][] {
  if (!amenities?.length) return [...COTTAGE_AMENITIES];
  if (
    amenities.length === HOTEL_STYLE_AMENITIES.length &&
    amenities.every((item, i) => item === HOTEL_STYLE_AMENITIES[i])
  ) {
    return [...COTTAGE_AMENITIES];
  }
  return amenities.map((item) => AMENITY_LABEL_ALIASES[item] ?? (item as (typeof COTTAGE_AMENITIES)[number]));
}

export function normalizeCottage<
  T extends { slug?: string; amenities?: string[]; heroImage?: string; gallery?: string[]; bedrooms?: number },
>(
  cottage: T,
): T {
  const amenities = normalizeCottageAmenities(cottage.amenities);
  const bedrooms = cottageBedrooms(cottage);
  const areaSqFt = cottageAreaSqFt(cottage);
  const withArea =
    areaSqFt != null
      ? { ...cottage, amenities, bedrooms, areaSqFt }
      : { ...cottage, amenities, bedrooms };
  if (cottage.slug === 'lake-house') {
    const gallery = [...MAUNA_COTTAGE_GALLERY];
    return {
      ...withArea,
      heroImage: gallery[0],
      gallery,
      heroVideo: cottageHeroVideoPath('lake-house'),
    };
  }
  if (cottage.slug === 'canopy-villa') {
    const gallery = [...TEJASVI_COTTAGE_GALLERY];
    return {
      ...withArea,
      heroImage: gallery[0],
      gallery,
      heroVideo: cottageHeroVideoPath('canopy-villa'),
    };
  }
  if (cottage.slug === 'earth-cottage') {
    const gallery = [...ARANYA_COTTAGE_GALLERY];
    return {
      ...withArea,
      heroImage: gallery[0],
      gallery,
      heroVideo: cottageHeroVideoPath('earth-cottage'),
    };
  }
  return withArea;
}

const KANNADA_BY_NAME: Record<string, string> = {
  Mauna: 'ಮೌನ',
  Aranya: 'ಅರಣ್ಯ',
  Tejasvi: 'ತೇಜಸ್ವಿ',
};

/** Built-up area by cottage slug (Mauna, Aranya, Tejasvi). */
export const COTTAGE_AREA_SQFT_BY_SLUG: Record<string, number> = {
  'lake-house': 900,
  'earth-cottage': 1100,
  'canopy-villa': 1300,
};

/** Bedrooms / beds on cottage detail (API seed may be stale). */
export const COTTAGE_BEDROOMS_BY_SLUG: Record<string, number> = {
  'lake-house': 1,
  'earth-cottage': 1,
  'canopy-villa': 2,
};

export function cottageBedrooms(cottage: { slug?: string; bedrooms?: number }): number {
  if (cottage.slug && COTTAGE_BEDROOMS_BY_SLUG[cottage.slug] != null) {
    return COTTAGE_BEDROOMS_BY_SLUG[cottage.slug]!;
  }
  const n = cottage.bedrooms;
  return n != null && n > 0 ? n : 1;
}

export function cottageAreaSqFt(cottage: { slug?: string; areaSqFt?: number }): number | undefined {
  if (cottage.areaSqFt != null && cottage.areaSqFt > 0) return cottage.areaSqFt;
  if (!cottage.slug) return undefined;
  return COTTAGE_AREA_SQFT_BY_SLUG[cottage.slug];
}

export function formatCottageAreaSqFt(sqFt: number): string {
  return `${sqFt.toLocaleString('en-IN')} sq. ft.`;
}

export function formatCottagePriceInr(n: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);
}

export function cottageTaxesPerNight(pricePerNight: number): number {
  return Math.round(pricePerNight * 0.18);
}

export function cottageDisplayName(cottage: { name: string; nameKannada?: string }) {
  const kn = cottage.nameKannada?.trim() || KANNADA_BY_NAME[cottage.name];
  return kn ? `${cottage.name} (${kn})` : cottage.name;
}

export const COTTAGE_LOCATION_SUBTITLE = 'Entire cottage';

export {
  COTTAGE_PROPERTY_AMENITY_SECTIONS,
  cottagePropertyAmenityPreviewLabels,
  cottagePropertyAmenityTotalCount,
  type CottagePropertyAmenityItem,
  type CottagePropertyAmenitySection,
} from './cottagePropertyAmenities';

export function cottagePropertyAmenityLabels(): readonly string[] {
  return cottagePropertyAmenityPreviewLabels();
}

export type CottageListingHighlight = {
  id: string;
  title: string;
  detail: string;
};

export function cottageListingHighlights(cottage: {
  name: string;
  tagline?: string;
  bedrooms: number;
}): CottageListingHighlight[] {
  const bhk = cottage.bedrooms >= 2 ? 'Two-bedroom' : 'One-bedroom';
  return [
    {
      id: 'top',
      title: 'Top rated on Mashpi Farms',
      detail: 'Guests love the calm cottages, farm breakfasts, and estate pool among stays near Bengaluru.',
    },
    {
      id: 'hills',
      title: 'Near the Nandi Hills foothills',
      detail: 'Open countryside, village walks, and an easy drive from Bengaluru in about 90 minutes.',
    },
    {
      id: 'cottage',
      title: `${bhk} cottage with private outdoor space`,
      detail: cottage.tagline || 'Deck, lawn, or garden for slow mornings and unhurried evenings.',
    },
    {
      id: 'host',
      title: 'Responsive hosting from Mashpi',
      detail: 'On-site team for check-in, meals, and farm tours throughout your stay.',
    },
  ];
}

export function cottageLocationBlurb() {
  return 'Mashpi Farms sits on a regenerative homestead in Kotaladinne, Karnataka — roughly 90 minutes north of Bengaluru and Kempegowda International Airport. Nandi Hills, village markets, and quiet country roads are an easy drive away.';
}

/** Single flowing block — no blank-line gaps from seed longDescription newlines. */
export function cottageProseText(text: string) {
  return text
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .join(' ');
}

export function cottageAboutSections(cottage: {
  name: string;
  description?: string;
  longDescription?: string;
  amenities?: string[];
  maxGuests: number;
  bedrooms: number;
}): { heading: string; body: string }[] {
  const stayCopy = cottageProseText(cottage.longDescription || cottage.description || '');
  const amenities = normalizeCottageAmenities(cottage.amenities);
  const bedroomLabel = cottage.bedrooms >= 2 ? 'two-bedroom' : 'one-bedroom';

  return [
    {
      heading: 'Elegant accommodation',
      body: stayCopy,
    },
    {
      heading: 'Comfortable amenities',
      body: `This ${bedroomLabel} cottage welcomes up to ${cottage.maxGuests} guests. You have ${amenities.join(', ')}, plus farm breakfast, walking trails, and pool access across the seven-acre estate.`,
    },
    {
      heading: 'Convenient location',
      body:
        'Mashpi Farms sits north of Bengaluru on a regenerative homestead in Kotaladinne, Karnataka — about 90 minutes from Kempegowda International Airport. Guests enjoy easy drives to Nandi Hills, local villages, and quiet countryside paths.',
    },
  ];
}

/** Full gallery path (never `_thumbs/`) with graded WebP when available. */
export function normalizeCottageGallerySrc(src: string): string {
  const canonical = canonicalCottageGalleryPath(src);
  const withoutThumb = canonical.replace('/graded/gallery/_thumbs/', '/graded/gallery/');
  return mashpiGradedSrc(withoutThumb);
}

/** Stable identity for dedupe — one DJI `Photo_*` id, one file per basename. */
export function cottageGalleryIdentityKey(src: string): string {
  const path = normalizeCottageGallerySrc(src);
  const dji = path.match(/Photo_(\d+)_DJI/);
  if (dji) return `dji:${dji[1]}`;
  const base = path.split('/').pop()?.split('?')[0] ?? path;
  return `file:${base}`;
}

/** Hero image first, then gallery — unique, full-res paths only (use SiteImage at render). */
export function cottageGalleryPaths(cottage: { heroImage?: string; gallery?: string[] }) {
  const seen = new Set<string>();
  const paths: string[] = [];
  for (const raw of [cottage.heroImage, ...(cottage.gallery ?? [])]) {
    if (!raw?.trim() || isMashpiExcludedImageSrc(raw)) continue;
    const src = normalizeCottageGallerySrc(raw);
    if (isMashpiExcludedImageSrc(src)) continue;
    const key = cottageGalleryIdentityKey(src);
    if (seen.has(key)) continue;
    seen.add(key);
    paths.push(src);
  }
  return refineCottageGalleryForDisplay(paths);
}

/** Optional DJI frame id for amenities backdrop (full graded path resolved from gallery list). */
const COTTAGE_AMENITY_BACKDROP_DJI: Record<string, string> = {
  'earth-cottage': 'Photo_263776_DJI',
  'canopy-villa': 'Photo_264432_DJI',
};

/** Full-res still behind the amenities card — matches 2nd hero thumb when possible. */
export function cottageAmenityBackdropPath(cottage: {
  slug?: string;
  heroImage?: string;
  gallery?: string[];
}): string {
  const paths = cottageGalleryPaths(cottage);
  if (!paths.length) return '';
  const marker = cottage.slug ? COTTAGE_AMENITY_BACKDROP_DJI[cottage.slug] : undefined;
  if (marker) {
    const match = paths.find((p) => p.includes(marker));
    if (match) return match;
  }
  return paths[1] ?? paths[0] ?? '';
}

/** @deprecated Use cottageGalleryPaths — kept for imports that expected this name. */
export const cottagePhotoUrls = cottageGalleryPaths;

/** Estate videos per amenity (same clips as home luxury-rest section). */
const COTTAGE_AMENITY_VIDEO_BY_LABEL: Record<(typeof COTTAGE_AMENITIES)[number], string> = {
  'Farm animal tour': '/videos/animal-farm.mov',
  'Swimming pool': '/videos/pool-edited.mov',
  '5 acres farm tour': '/videos/permaculture.mov',
  'Walking trails': '/videos/walkway-nature.mov',
  Bonfire: '/videos/bonfire-night.mov',
};

/** One autoplay video slide per amenity line. */
export function cottageAmenitySlides(_cottage: { heroImage?: string; gallery?: string[] }) {
  return COTTAGE_AMENITIES.map((label) => ({
    label,
    src: '',
    alt: label,
    videoPath: COTTAGE_AMENITY_VIDEO_BY_LABEL[label],
  }));
}

const DEFAULT_COTTAGE_HERO_VIDEO = '/videos/glass-cottage.mov';

const COTTAGE_HERO_VIDEO_BY_SLUG: Record<string, string> = {
  'earth-cottage': '/videos/aranya-hero.mov',
  'lake-house': '/videos/mauna-hero.mov',
  'canopy-villa': '/videos/tejasvi-hero.mov',
};

/** Default hero video on cottage detail + home showcase carousel. */
export function cottageHeroVideoPath(slug: string): string {
  return COTTAGE_HERO_VIDEO_BY_SLUG[slug] ?? DEFAULT_COTTAGE_HERO_VIDEO;
}

/** Hero video — DB/upload URL when set; otherwise slug default (local paths map to `*-web.mp4`). */
export function resolveCottageHeroVideo(cottage: { slug: string; heroVideo?: string }): string {
  const defaultPath = videoWebPath(cottageHeroVideoPath(cottage.slug)) || cottageHeroVideoPath(cottage.slug);
  const custom = cottage.heroVideo?.trim();
  if (!custom) return defaultPath;
  if (/^https?:\/\//i.test(custom) && /ik\.imagekit\.io/i.test(custom)) {
    const base = custom.split('?')[0] ?? custom;
    if (/-web\.mp4$/i.test(base)) {
      const stem = base.replace(/-web\.mp4$/i, '');
      return (
        imageKitPlaybackVideoUrl(`${stem}.MP4`) ||
        imageKitPlaybackVideoUrl(`${stem}.mp4`) ||
        imageKitPlaybackVideoUrl(`${stem}.mov`) ||
        imageKitPlaybackVideoUrl(base)
      );
    }
    return imageKitPlaybackVideoUrl(custom);
  }
  return videoWebPath(custom) || custom || defaultPath;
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
    heroImage: MAUNA_COTTAGE_GALLERY[0],
    heroVideo: cottageHeroVideoPath('lake-house'),
    gallery: [...MAUNA_COTTAGE_GALLERY],
    amenities: [...COTTAGE_AMENITIES],
    maxGuests: 2,
    bedrooms: 1,
    areaSqFt: 900,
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
    heroImage: ARANYA_COTTAGE_GALLERY[0],
    heroVideo: cottageHeroVideoPath('earth-cottage'),
    gallery: [...ARANYA_COTTAGE_GALLERY],
    amenities: [...COTTAGE_AMENITIES],
    maxGuests: 2,
    bedrooms: 1,
    areaSqFt: 1100,
    pricePerNight: 14999,
    checkInTime: '14:00',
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
    heroImage: TEJASVI_COTTAGE_GALLERY[0],
    heroVideo: cottageHeroVideoPath('canopy-villa'),
    gallery: [...TEJASVI_COTTAGE_GALLERY],
    amenities: [...COTTAGE_AMENITIES],
    maxGuests: 4,
    bedrooms: 2,
    areaSqFt: 1300,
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