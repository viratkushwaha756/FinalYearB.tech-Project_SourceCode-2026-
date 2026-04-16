const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  property: {
    type: mongoose.Schema.Types.Mixed, // Allow both ObjectId and String for hardcoded properties
    ref: 'Property',
    required: true
  },
  room: {
    roomType: String,
    roomId: String
  },
  // Optional short-stay / hourly booking metadata (non-breaking)
  bookingType: {
    type: String,
    enum: ['monthly', 'short_stay'],
    default: 'monthly'
  },
  shortStay: {
    isShortStay: {
      type: Boolean,
      default: false
    },
    from: Date, // exact start date-time
    to: Date,   // exact end date-time
    durationHours: Number,
    pricingMode: {
      type: String,
      enum: ['hourly', 'daily', 'custom'],
      default: 'hourly'
    }
  },
  checkIn: {
    type: Date,
    required: true
  },
  checkOut: {
    type: Date,
    required: true
  },
  guests: {
    type: Number,
    default: 1
  },
  totalAmount: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending'
  },
  payment: {
    status: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending'
    },
    method: String,
    transactionId: String,
    paidAt: Date,
    paymentId: String,
    paymentToken: String,
    upiString: String,
    qrCode: String,
    amount: Number,
    generatedAt: Date
  },
  contactInfo: {
    name: String,
    phone: String,
    email: String
  },
  remarks: String,
  qrCode: {
    data: String,
    token: String,
    generatedAt: Date
  },
  bookingReference: {
    type: String,
    unique: true,
    sparse: true
  },
  isConfirmed: {
    type: Boolean,
    default: false
  },
  confirmedAt: Date,
  receiptGenerated: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Booking', bookingSchema);

