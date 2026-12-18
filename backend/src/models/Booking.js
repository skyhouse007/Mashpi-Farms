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
    stay: {
      checkedInAt: Date,
      checkedOutAt: Date,
      checkInChecklist: {
        towels: { type: Boolean, default: false },
        roomClean: { type: Boolean, default: false },
        bathroomClean: { type: Boolean, default: false },
        freebiesGiven: { type: Boolean, default: false },
      },
      checkOutChecklist: {
        belongingsCleared: { type: Boolean, default: false },
        cottageInspected: { type: Boolean, default: false },
        keysReturned: { type: Boolean, default: false },
        extrasSettled: { type: Boolean, default: false },
      },
      orders: [
        {
          description: { type: String, required: true },
          amount: { type: Number, required: true },
          quantity: { type: Number, default: 1, min: 1 },
          createdAt: { type: Date, default: Date.now },
        },
      ],
      bill: {
        generatedAt: Date,
        roomTotal: Number,
        ordersTotal: Number,
        grandTotal: Number,
      },
    },
  },
  { timestamps: true }
);

bookingSchema.index({ cottage: 1, checkInDate: 1, checkOutDate: 1 });

export default mongoose.model('Booking', bookingSchema);