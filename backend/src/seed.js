import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Cottage from './models/Cottage.js';
import Farm from './models/Farm.js';

const IMG = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=80`;

const COTTAGE_AMENITIES = [
  'Farm animal tour',
  'Swimming pool',
  '5 acres farm tour',
  'Walking trails',
  'Bonfire',
];

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mashpifarms';

try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
} catch (err) {
  console.error('\nCould not connect to MongoDB.');
  console.error('Start MongoDB locally, or set MONGODB_URI in backend/.env (e.g. MongoDB Atlas).\n');
  console.error(err.message);
  process.exit(1);
}

const email = process.env.ADMIN_EMAIL || 'admin@mashpifarms.com';
const password = process.env.ADMIN_PASSWORD || '2233';
const hash = await bcrypt.hash(password, 12);

await User.deleteMany({ email });
await User.create({
  name: 'Mashpi Admin',
  email,
  passwordHash: hash,
  role: 'admin',
});

await Cottage.deleteMany({});
await Cottage.insertMany([
  {
    slug: 'lake-house',
    name: 'Mauna',
    nameKannada: 'ಮೌನ',
    tagline: '1 BHK · Landscape on every side',
    description:
      'A one-bedroom cottage at the top of the farm, with full glass walls—wake with the landscape all around you.',
    longDescription: `Mauna means silence, not an empty one but the kind that fills you up. Set within Mashpi Farms, Mauna is your quiet corner of nature, where nothing asks for your attention and everything gently earns it.

Wake to birdsong, enjoy farm-fresh organic meals, read, reflect, or simply sit with the trees and let your thoughts settle.

Mauna: where silence speaks.`,
    heroImage: '/images/cottages/mauna/mauna-01.jpg',
    gallery: [
      '/images/cottages/mauna/mauna-01.jpg',
      '/images/cottages/mauna/mauna-02.jpg',
      '/images/cottages/mauna/mauna-03.jpg',
      '/images/cottages/mauna/mauna-04.jpg',
      '/images/cottages/mauna/mauna-05.jpg',
      '/images/cottages/mauna/mauna-06.jpg',
      '/images/cottages/mauna/mauna-07.jpg',
      '/images/cottages/mauna/mauna-08.jpg',
      '/images/cottages/mauna/mauna-09.jpg',
    ],
    amenities: [...COTTAGE_AMENITIES],
    maxGuests: 2,
    bedrooms: 1,
    areaSqFt: 900,
    pricePerNight: 11999,
    checkInTime: '14:00',
    checkOutTime: '10:30',
    featured: true,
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
    areaSqFt: 1100,
    pricePerNight: 14999,
    checkInTime: '15:00',
    checkOutTime: '11:00',
    featured: true,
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
    slug: 'canopy-villa',
    name: 'Tejasvi',
    nameKannada: 'ತೇಜಸ್ವಿ',
    tagline: '2 BHK · Room for quiet, shared',
    description:
      'A two-bedroom cottage for those who like their quiet shared—twin bedrooms, shared living, and deck space near Bangalore.',
    longDescription: `Tejasvi means radiant, and that is how your days here are meant to feel. Set within Mashpi Farms, Tejasvi is your bright corner of nature, made for slow mornings, golden evenings and a fresh spark of energy.

Wake to birdsong, enjoy farm-fresh organic meals, take a dip in the pool, or sit back and watch the light move across the trees.

Tejasvi: come rest, leave glowing.`,
    heroImage: '/images/cottages/tejasvi/tejasvi-01.jpg',
    gallery: ['/images/cottages/tejasvi/tejasvi-01.jpg', '/images/cottages/tejasvi/tejasvi-02.jpg'],
    amenities: [...COTTAGE_AMENITIES],
    maxGuests: 4,
    bedrooms: 2,
    areaSqFt: 1300,
    pricePerNight: 10999,
    checkInTime: '14:00',
    checkOutTime: '11:00',
    featured: true,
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
]);

await Farm.deleteMany({});
await Farm.create({
  heroTitle: 'Mashpi Farms',
  heroSubtitle: 'Bangalore’s most considered nature-first luxury estate',
  heroImage: IMG('photo-1500382017468-90403fed3eff'),
  about:
    'Spread across seventy acres of restored woodland and organic farmland, Mashpi Farms is where Karnataka’s biodiversity meets intentional hospitality. We are not a hotel pasted onto land—we are land that invites you to stay.',
  philosophy:
    'Luxury, to us, is agency: clean water, honest food, time unhurried, and design that disappears so the forest can speak.',
  experiences: [
    {
      title: 'Regenerative Farm Walks',
      description: 'Trace your meal from soil to kitchen with our head agronomist.',
      icon: 'leaf',
    },
    {
      title: 'Forest Bathing',
      description: 'Guided shinrin-yoku sessions along misted trails.',
      icon: 'trees',
    },
    {
      title: 'Chef’s Table',
      description: 'Zero-mile dining under the banyan—menus change with the monsoon.',
      icon: 'flame',
    },
    {
      title: 'Wildlife Observation',
      description: 'Ethical hides for peafowl, civet, and over forty bird species.',
      icon: 'binoculars',
    },
  ],
  sustainability: [
    '100% renewable energy on property',
    'Rainwater harvesting & greywater loops',
    'No single-use plastics',
    'Local employment & fair-wage guilds',
    'Native species reforestation program',
  ],
  gallery: [
    IMG('photo-1464226183344-aa96fee35a76'),
    IMG('photo-1416879595882-3373a0480b5b'),
    IMG('photo-1625246333195-78d9c38ad449'),
  ],
  location: {
    address:
      'Mashpi Farms, JC3G+VV2, Bommasettihalli, Taluk, Kotaladinne, Karnataka 561210',
    city: 'Kotaladinne',
    region: 'Karnataka',
    coordinates: { lat: 13.2842, lng: 77.3214 },
  },
});

console.log('Seed complete.');
console.log(`Admin: ${email} / ${password}`);
await mongoose.disconnect();