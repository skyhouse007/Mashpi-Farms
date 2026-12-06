import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Cottage from './models/Cottage.js';
import Farm from './models/Farm.js';

const IMG = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=80`;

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
const password = process.env.ADMIN_PASSWORD || 'MashpiAdmin2024!';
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
    slug: 'canopy-villa',
    name: 'The Canopy Villa',
    tagline: '2 BHK · Elevated calm among old-growth canopies',
    description:
      'Our flagship two-bedroom (2 BHK) cottage—glass-wrapped living, twin bedrooms, private decks, and forest baths near Bangalore.',
    longDescription:
      'The Canopy Villa is designed for guests who want Bangalore’s luxury without sacrificing the wild. Floor-to-ceiling windows frame hundred-year-old trees, while locally sourced teak and stone ground the space in Karnataka craftsmanship. Your mornings begin with filtered light and birdsong; evenings with organic farm-to-table dining arranged on request.',
    heroImage: IMG('photo-1582719478250-c89cae4dc85b'),
    gallery: [
      IMG('photo-1520250497591-112f2f40a3f4'),
      IMG('photo-1445019980597-93fa8acb246c'),
      IMG('photo-1566073771259-6a8506099945'),
    ],
    amenities: [
      'Private infinity-edge plunge pool',
      'Outdoor rainforest shower',
      'In-villa breakfast',
      'Star-gazing deck',
      'EV charging',
      'Dedicated butler on call',
    ],
    maxGuests: 4,
    bedrooms: 2,
    pricePerNight: 38500,
    checkInTime: '14:00',
    checkOutTime: '11:00',
    featured: true,
    faqs: [
      {
        question: 'Is the villa child-friendly?',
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
  {
    slug: 'earth-cottage',
    name: 'Earth Cottage',
    tagline: '1 BHK · Permaculture gardens & earth-built calm',
    description:
      'Earth Cottage is our soil-forward 1 BHK—cob walls, living roof, yoga deck, and daily farm workshops steps from your door.',
    longDescription:
      'Earth Cottage celebrates regenerative architecture. Natural insulation keeps the space cool through Karnataka summers without heavy air conditioning. Ayurvedic bath amenities, a meditation nook, and direct access to our permaculture gardens make this cottage ideal for digital detox weekends while remaining under two hours from the city.',
    heroImage: IMG('photo-1505693416388-ac5ce068fe85'),
    gallery: [
      IMG('photo-1505693416388-ac5ce068fe85'),
      IMG('photo-1445019980597-93fa8acb246c'),
      IMG('photo-1631049307264-da0ec9d70304'),
    ],
    amenities: [
      'Living roof garden',
      'Ayurvedic bath ritual kit',
      'Yoga deck',
      'Herbal tea library',
      'Compost-to-table workshop access',
      'Bicycle fleet',
    ],
    maxGuests: 2,
    bedrooms: 1,
    pricePerNight: 24500,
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
    slug: 'lake-house',
    name: 'The Lake House',
    tagline: '1 BHK · Private jetty & lakeside sundowners',
    description:
      'The Lake House is a water-focused 1 BHK—kayak, copper outdoor bath, fire pit, and chef-led dinners on the deck.',
    longDescription:
      'The Lake House is Mashpi’s celebration of water as restoration. Wide sliding doors open to a private jetty, while interiors use reclaimed wood and hand-loomed linens from local cooperatives. Ideal for honeymoons and intimate celebrations, with optional violin dinners on the deck.',
    heroImage: IMG('photo-1499793983690-e29da59ef1c2'),
    gallery: [
      IMG('photo-1499793983690-e29da59ef1c2'),
      IMG('photo-1523217582562-09d0def993a6'),
      IMG('photo-1512917774080-9991f1c4c750'),
    ],
    amenities: [
      'Private jetty & kayak',
      'Outdoor copper bathtub',
      'Champagne sundowner service',
      'In-room massage',
      'Curated vinyl & sound system',
      'Fire pit ensemble',
    ],
    maxGuests: 2,
    bedrooms: 1,
    pricePerNight: 32000,
    checkInTime: '14:00',
    checkOutTime: '10:30',
    featured: true,
    faqs: [
      {
        question: 'Is swimming allowed in the lake?',
        answer: 'Yes, during designated hours with lifeguard supervision on weekends.',
        order: 1,
      },
      {
        question: 'Do you host small events?',
        answer:
          'Intimate gatherings up to 12 guests can be hosted on the lakeside lawn with prior approval.',
        order: 2,
      },
      {
        question: 'What meals are available?',
        answer: 'Full board and à la carte menus feature produce harvested within 500 meters of your table.',
        order: 3,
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