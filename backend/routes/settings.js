/**
 * Settings Routes - Manage Property Types, Locations, and Site Pricing
 * Admin-only routes for managing site-wide settings
 */
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const PropertyType = require('../models/PropertyType');
const Location = require('../models/Location');
const SiteSetting = require('../models/SiteSetting');

// ==============================================
// PROPERTY TYPES MANAGEMENT
// ==============================================

// Get all property types (PUBLIC - no auth required)
router.get('/property-types', async (req, res) => {
  try {
    const types = await PropertyType.find({ isActive: true })
      .sort({ displayOrder: 1, label: 1 });
    res.json({ success: true, data: types });
  } catch (error) {
    console.error('[Settings PropertyTypes]', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get all property types (including inactive - for admin)
router.get('/property-types/all', async (req, res) => {
  try {
    const types = await PropertyType.find()
      .sort({ displayOrder: 1, label: 1 });
    res.json({ success: true, data: types });
  } catch (error) {
    console.error('[Settings PropertyTypes All]', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Create property type (ADMIN ONLY)
router.post('/property-types', protect, authorize('admin'), async (req, res) => {
  try {
    const { value, label, description, icon, displayOrder, isActive, image } = req.body;
    
    if (!value || !label) {
      return res.status(400).json({ success: false, message: 'Value and label are required' });
    }

    const propertyType = new PropertyType({
      value: value.toLowerCase().trim(),
      label,
      description,
      icon: icon || 'fa-building',
      displayOrder: displayOrder || 0,
      isActive: isActive !== undefined ? isActive : true,
      image: image || ''
    });

    await propertyType.save();
    res.status(201).json({ success: true, data: propertyType });
  } catch (error) {
    if (error.code === 11000) {
      const value = (req.body.value || '').toLowerCase().trim();
      return res.status(400).json({
        success: false,
        message: `A property type with value "${value}" already exists. Use a different Value (e.g. ${value}_girls or ${value}_boys) or edit the existing one. To add more property listings with location and pricing, use Properties in the sidebar.`
      });
    }
    console.error('[Settings Create PropertyType]', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update property type (ADMIN ONLY)
router.put('/property-types/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const propertyType = await PropertyType.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    
    if (!propertyType) {
      return res.status(404).json({ success: false, message: 'Property type not found' });
    }
    
    res.json({ success: true, data: propertyType });
  } catch (error) {
    console.error('[Settings Update PropertyType]', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete property type (ADMIN ONLY)
router.delete('/property-types/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const propertyType = await PropertyType.findByIdAndDelete(req.params.id);
    if (!propertyType) {
      return res.status(404).json({ success: false, message: 'Property type not found' });
    }
    res.json({ success: true, message: 'Property type deleted' });
  } catch (error) {
    console.error('[Settings Delete PropertyType]', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==============================================
// LOCATIONS MANAGEMENT
// ==============================================

// Get all locations (PUBLIC - no auth required)
router.get('/locations', async (req, res) => {
  try {
    const locations = await Location.find({ isActive: true })
      .sort({ state: 1, city: 1 });
    
    // Group by state for easier frontend use
    const grouped = locations.reduce((acc, loc) => {
      const state = loc.state.charAt(0).toUpperCase() + loc.state.slice(1);
      if (!acc[state]) acc[state] = [];
      acc[state].push({
        city: loc.city.charAt(0).toUpperCase() + loc.city.slice(1),
        state: state,
        stateCode: loc.stateCode,
        _id: loc._id
      });
      return acc;
    }, {});

    // Also return flat list for dropdowns
    const cities = [...new Set(locations.map(l => l.city.charAt(0).toUpperCase() + l.city.slice(1)))].sort();
    const states = [...new Set(locations.map(l => l.state.charAt(0).toUpperCase() + l.state.slice(1)))].sort();

    res.json({ 
      success: true, 
      data: { 
        grouped,
        cities,
        states,
        all: locations.map(l => ({
          city: l.city.charAt(0).toUpperCase() + l.city.slice(1),
          state: l.state.charAt(0).toUpperCase() + l.state.slice(1),
          stateCode: l.stateCode,
          _id: l._id
        }))
      }
    });
  } catch (error) {
    console.error('[Settings Locations]', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get all locations (including inactive - for admin)
router.get('/locations/all', protect, authorize('admin'), async (req, res) => {
  try {
    const locations = await Location.find()
      .sort({ state: 1, city: 1 });
    res.json({ success: true, data: locations });
  } catch (error) {
    console.error('[Settings Locations All]', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Create location (ADMIN ONLY)
router.post('/locations', protect, authorize('admin'), async (req, res) => {
  try {
    const { city, state, stateCode, displayOrder, isActive } = req.body;
    
    if (!city || !state) {
      return res.status(400).json({ success: false, message: 'City and state are required' });
    }

    const location = new Location({
      city: city.toLowerCase().trim(),
      state: state.toLowerCase().trim(),
      stateCode: stateCode?.toUpperCase().trim(),
      displayOrder: displayOrder || 0,
      isActive: isActive !== undefined ? isActive : true
    });

    await location.save();
    res.status(201).json({ 
      success: true, 
      data: {
        ...location.toObject(),
        city: city,
        state: state
      }
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'Location already exists' });
    }
    console.error('[Settings Create Location]', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update location (ADMIN ONLY)
router.put('/locations/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (updateData.city) updateData.city = updateData.city.toLowerCase().trim();
    if (updateData.state) updateData.state = updateData.state.toLowerCase().trim();
    if (updateData.stateCode) updateData.stateCode = updateData.stateCode.toUpperCase().trim();
    updateData.updatedAt = Date.now();

    const location = await Location.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );
    
    if (!location) {
      return res.status(404).json({ success: false, message: 'Location not found' });
    }
    
    res.json({ success: true, data: location });
  } catch (error) {
    console.error('[Settings Update Location]', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete location (ADMIN ONLY)
router.delete('/locations/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const location = await Location.findByIdAndDelete(req.params.id);
    if (!location) {
      return res.status(404).json({ success: false, message: 'Location not found' });
    }
    res.json({ success: true, message: 'Location deleted' });
  } catch (error) {
    console.error('[Settings Delete Location]', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==============================================
// SITE SETTINGS (default Short Stay pricing – admin can change)
// ==============================================

// Get site settings (PUBLIC – for price display; defaults used when property has no config)
router.get('/site', async (req, res) => {
  try {
    let doc = await SiteSetting.findOne();
    if (!doc) {
      doc = await SiteSetting.create({
        defaultShortStayHourlyRate: 50,
        defaultShortStayOneDayRate: 600
      });
    }
    res.json({
      success: true,
      data: {
        defaultShortStayHourlyRate: doc.defaultShortStayHourlyRate ?? 50,
        defaultShortStayOneDayRate: doc.defaultShortStayOneDayRate ?? 600
      }
    });
  } catch (error) {
    console.error('[Settings Site]', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update site settings (ADMIN ONLY – pricing, etc.)
router.put('/site', protect, authorize('admin'), async (req, res) => {
  try {
    const { defaultShortStayHourlyRate, defaultShortStayOneDayRate } = req.body;
    const update = {};
    if (typeof defaultShortStayHourlyRate === 'number' && defaultShortStayHourlyRate >= 0) {
      update.defaultShortStayHourlyRate = defaultShortStayHourlyRate;
    }
    if (typeof defaultShortStayOneDayRate === 'number' && defaultShortStayOneDayRate >= 0) {
      update.defaultShortStayOneDayRate = defaultShortStayOneDayRate;
    }
    const doc = await SiteSetting.findOneAndUpdate(
      {},
      { $set: update },
      { new: true, upsert: true }
    );
    res.json({
      success: true,
      data: {
        defaultShortStayHourlyRate: doc.defaultShortStayHourlyRate ?? 50,
        defaultShortStayOneDayRate: doc.defaultShortStayOneDayRate ?? 600
      }
    });
  } catch (error) {
    console.error('[Settings Update Site]', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
