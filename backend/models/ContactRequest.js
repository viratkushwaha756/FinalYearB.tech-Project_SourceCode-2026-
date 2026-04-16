const mongoose = require('mongoose');

const contactRequestSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  property: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: true
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Partner',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'viewed', 'contacted', 'responded', 'rejected', 'closed'],
    default: 'pending'
  },
  message: String,
  viewedAt: Date,
  contactedAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ContactRequest', contactRequestSchema);

