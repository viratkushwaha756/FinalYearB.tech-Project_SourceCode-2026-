const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Property = require('../models/Property');
const ContactRequest = require('../models/ContactRequest');
const { protect } = require('../middleware/auth');

// @route   GET /api/users/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', protect, async (req, res) => {
  try {
    if (req.userType !== 'user') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const user = await User.findById(req.user._id)
      .populate('favoriteProperties')
      .populate('contactRequests');

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', protect, async (req, res) => {
  try {
    if (req.userType !== 'user') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/users/favorite/:propertyId
// @desc    Add property to favorites
// @access  Private
router.post('/favorite/:propertyId', protect, async (req, res) => {
  try {
    if (req.userType !== 'user') {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if propertyId is a valid MongoDB ObjectId
    const mongoose = require('mongoose');
    if (!mongoose.Types.ObjectId.isValid(req.params.propertyId)) {
      return res.status(404).json({ message: 'Property not found' });
    }

    const property = await Property.findById(req.params.propertyId);
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    const user = await User.findById(req.user._id);
    
    if (user.favoriteProperties.includes(req.params.propertyId)) {
      return res.status(400).json({ message: 'Property already in favorites' });
    }

    user.favoriteProperties.push(req.params.propertyId);
    await user.save();

    res.json({
      success: true,
      message: 'Property added to favorites',
      favoriteCount: user.favoriteProperties.length
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/users/favorite/:propertyId
// @desc    Remove property from favorites
// @access  Private
router.delete('/favorite/:propertyId', protect, async (req, res) => {
  try {
    if (req.userType !== 'user') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const user = await User.findById(req.user._id);
    user.favoriteProperties = user.favoriteProperties.filter(
      id => id.toString() !== req.params.propertyId
    );
    await user.save();

    res.json({
      success: true,
      message: 'Property removed from favorites',
      favoriteCount: user.favoriteProperties.length
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/users/favorites
// @desc    Get user's favorite properties
// @access  Private
router.get('/favorites', protect, async (req, res) => {
  try {
    if (req.userType !== 'user') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const user = await User.findById(req.user._id).populate('favoriteProperties');

    res.json({
      success: true,
      count: user.favoriteProperties.length,
      data: user.favoriteProperties
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/users/contact-request/:propertyId
// @desc    Create contact request for property
// @access  Private
router.post('/contact-request/:propertyId', protect, async (req, res) => {
  try {
    if (req.userType !== 'user') {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if propertyId is a valid MongoDB ObjectId
    const mongoose = require('mongoose');
    if (!mongoose.Types.ObjectId.isValid(req.params.propertyId)) {
      return res.status(404).json({ message: 'Property not found' });
    }

    const property = await Property.findById(req.params.propertyId).populate('owner');
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // Check user's package for remaining contacts
    const user = await User.findById(req.user._id);
    const activePackage = user.purchasedPackages.find(
      pkg => pkg.expiresAt && pkg.expiresAt > new Date() && pkg.contactsRemaining > 0
    );

    if (!activePackage && user.purchasedPackages.length > 0) {
      return res.status(403).json({ 
        message: 'No remaining contacts in your package. Please upgrade your package.' 
      });
    }

    // Create contact request
    const contactRequest = await ContactRequest.create({
      user: req.user._id,
      property: req.params.propertyId,
      owner: property.owner._id,
      message: req.body.message
    });

    // Decrement contacts remaining if package exists
    if (activePackage) {
      activePackage.contactsRemaining -= 1;
      await user.save();
    }

    // Add to user's contact requests
    user.contactRequests.push(contactRequest._id);
    await user.save();

    res.status(201).json({
      success: true,
      message: 'Contact request created successfully',
      data: contactRequest
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/users/contact-requests
// @desc    Get user's contact requests
// @access  Private
router.get('/contact-requests', protect, async (req, res) => {
  try {
    if (req.userType !== 'user') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const contactRequests = await ContactRequest.find({ user: req.user._id })
      .populate('property', 'title propertyType location images priceRange')
      .populate('owner', 'name email phone businessName')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: contactRequests.length,
      data: contactRequests
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/users/contact-requests/:id
// @desc    Update contact request status (user can mark as closed etc.)
// @access  Private
router.put('/contact-requests/:id', protect, async (req, res) => {
  try {
    if (req.userType !== 'user') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const contactRequest = await ContactRequest.findById(req.params.id);
    if (!contactRequest) {
      return res.status(404).json({ message: 'Contact request not found' });
    }
    if (contactRequest.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this request' });
    }

    const { status } = req.body;
    const allowed = ['pending', 'viewed', 'contacted', 'responded', 'rejected', 'closed'];
    if (status && allowed.includes(status)) {
      contactRequest.status = status;
      await contactRequest.save();
    }

    res.json({
      success: true,
      data: contactRequest
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

