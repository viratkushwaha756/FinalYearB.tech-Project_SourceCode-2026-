const mongoose = require('mongoose');

const requirementSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  propertyType: {
    type: String,
    enum: ['pg', 'hostel', 'corporate_pg', 'studio', 'all'],
    required: true
  },
  location: {
    city: {
      type: String,
      required: true
    },
    area: String,
    state: String
  },
  budget: {
    min: Number,
    max: Number
  },
  accommodationFor: {
    type: String,
    enum: ['male', 'female', 'both']
  },
  requirements: String,
  status: {
    type: String,
    enum: ['pending', 'matched', 'completed', 'cancelled'],
    default: 'pending'
  },
  matchedProperties: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Requirement', requirementSchema);

