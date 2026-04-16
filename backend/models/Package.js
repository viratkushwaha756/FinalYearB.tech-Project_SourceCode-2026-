const mongoose = require('mongoose');

const packageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    enum: ['Free', 'Freemium', 'Premium']
  },
  price: {
    type: Number,
    required: true,
    default: 0
  },
  features: {
    contactViews: {
      type: Number,
      required: true
    },
    prioritySupport: {
      type: Boolean,
      default: false
    },
    dedicatedManager: {
      type: Boolean,
      default: false
    },
    agreementSupport: {
      type: Boolean,
      default: false
    },
    complementaryStay: {
      type: Boolean,
      default: false
    },
    refundGuarantee: {
      type: Boolean,
      default: false
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Package', packageSchema);

