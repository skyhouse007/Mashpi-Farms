import mongoose from 'mongoose';

const discoverItemSchema = new mongoose.Schema(
  {
    googlePlaceId: String,
    name: String,
    rating: Number,
    userRatingCount: Number,
    googleMapsUri: String,
    lat: Number,
    lng: Number,
    photoName: String,
    types: [String],
  },
  { _id: false }
);

const nearbyDiscoverCacheSchema = new mongoose.Schema(
  {
    slug: { type: String, default: 'default', unique: true },
    items: [discoverItemSchema],
    syncedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model('NearbyDiscoverCache', nearbyDiscoverCacheSchema);