import mongoose from 'mongoose';

const farmSchema = new mongoose.Schema(
  {
    heroTitle: String,
    heroSubtitle: String,
    heroImage: String,
    about: String,
    philosophy: String,
    experiences: [
      {
        title: String,
        description: String,
        icon: String,
      },
    ],
    sustainability: [String],
    gallery: [String],
    location: {
      address: String,
      city: { type: String, default: 'Bangalore' },
      region: String,
      coordinates: { lat: Number, lng: Number },
    },
  },
  { timestamps: true }
);

export default mongoose.model('Farm', farmSchema);