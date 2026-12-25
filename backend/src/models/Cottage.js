import mongoose from 'mongoose';

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    answer: { type: String, required: true },
    order: { type: Number, default: 0 },
  },
  { _id: true }
);

const photoTourCategorySchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    coverImage: String,
    photos: { type: [String], default: [] },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const cottageSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    nameKannada: String,
    tagline: String,
    description: String,
    longDescription: String,
    heroImage: String,
    heroVideo: String,
    gallery: [String],
    photoTourCategories: [photoTourCategorySchema],
    amenities: [String],
    maxGuests: { type: Number, default: 2 },
    bedrooms: { type: Number, default: 1 },
    areaSqFt: { type: Number },
    pricePerNight: { type: Number, required: true },
    checkInTime: { type: String, default: '14:00' },
    checkOutTime: { type: String, default: '11:00' },
    featured: { type: Boolean, default: false },
    faqs: [faqSchema],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Cottage', cottageSchema);