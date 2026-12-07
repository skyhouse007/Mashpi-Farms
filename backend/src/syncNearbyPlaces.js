import 'dotenv/config';
import mongoose from 'mongoose';
import { syncAllNearbyPlaces } from './services/nearbyPlaces.js';

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mashpifarms';

await mongoose.connect(uri);
const result = await syncAllNearbyPlaces({ force: true });
console.log(result);
await mongoose.disconnect();