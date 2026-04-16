// models/Admin.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const adminSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: '', trim: true },
    password: { type: String, required: true, select: false },
    gender: { type: String, default: 'other' },
    role: { type: String, default: 'admin' },
    isVerified: { type: Boolean, default: true }
  },
  { timestamps: true, collection: 'admin' } // force Mongo collection name: admin
);

// Accept BOTH:
// - plaintext passwords (as user requested)
// - bcrypt-hashed passwords (more secure)
adminSchema.methods.matchPassword = async function (enteredPassword) {
  const stored = this.password || '';
  const looksHashed = stored.startsWith('$2a$') || stored.startsWith('$2b$') || stored.startsWith('$2y$');
  if (looksHashed) {
    return bcrypt.compare(enteredPassword, stored);
  }
  return stored === enteredPassword;
};

module.exports = mongoose.model('Admin', adminSchema, 'admin');

