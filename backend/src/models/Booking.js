import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    cottage: { type: mongoose.Schema.Types.ObjectId, ref: 'Cottage', required: true },
    guestName: { type: String, required: true },
    guestEmail: { type: String, required: true },
    guestPhone: String,
    guestIdNumber: String,
    guestIdDocument: String,
    guestIdDocumentName: String,
    guestIdDocumentFileId: String,
    checkInDate: { type: Date, required: true },
    checkOutDate: { type: Date, required: true },
    checkInTime: String,
    checkOutTime: String,
    guests: { type: Number, default: 2 },
    nights: { type: Number, required: true },
    pricePerNight: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled', 'completed'],
      default: 'pending',
    },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'processing', 'paid', 'refunded', 'failed'],
      default: 'unpaid',
    },
    stripeSessionId: String,
    stripePaymentIntentId: String,
    specialRequests: String,
    confirmationCode: { type: String, unique: true, sparse: true },
  },
  { timestamps: true }
);

bookingSchema.index({ cottage: 1, checkInDate: 1, checkOutDate: 1 });

export default mongoose.model('Booking', bookingSchema);