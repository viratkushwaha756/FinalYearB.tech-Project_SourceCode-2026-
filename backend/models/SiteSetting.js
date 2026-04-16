/**
 * SiteSetting Model
 * Single-document store for site-wide settings (e.g. default Short Stay pricing)
 */
const mongoose = require('mongoose');

const siteSettingSchema = new mongoose.Schema({
  defaultShortStayHourlyRate: { type: Number, default: 50 },
  defaultShortStayOneDayRate: { type: Number, default: 600 },
  updatedAt: { type: Date, default: Date.now }
}, { collection: 'site_settings', strict: true });

siteSettingSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('SiteSetting', siteSettingSchema);
