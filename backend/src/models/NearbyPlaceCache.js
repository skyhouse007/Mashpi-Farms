import mongoose from 'mongoose';

const nearbyPlaceCacheSchema = new mongoose.Schema(
  {
    placeKey: { type: String, required: true, unique: true },
    googlePlaceId: String,
    googleName: String,
    lat: Number,
    lng: Number,
    rating: Number,
    userRatingCount: Number,
    googleMapsUri: String,
    editorialSummary: String,
    driveDurationText: String,
    openingHours: [String],
    openNow: Boolean,
    websiteUri: String,
    nationalPhoneNumber: String,
    reviews: [
      {
        text: String,
        authorName: String,
        rating: Number,
        publishTime: String,
      },
    ],
    photoName: String,
    syncedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model('NearbyPlaceCache', nearbyPlaceCacheSchema);