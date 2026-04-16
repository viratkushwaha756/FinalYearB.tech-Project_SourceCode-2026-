const express = require('express');
const router = express.Router();
const Partner = require('../models/Partner');
const Property = require('../models/Property');
const ContactRequest = require('../models/ContactRequest');
const { protect } = require('../middleware/auth');

// @route   GET /api/partners/profile
// @desc    Get partner profile
// @access  Private
router.get('/profile', protect, async (req, res) => {
  try {
    if (req.userType !== 'partner') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const partner = await Partner.findById(req.user._id)
      .populate('properties')
      .populate('bookings');

    res.json({
      success: true,
      data: partner
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/partners/profile
// @desc    Update partner profile
// @access  Private
router.put('/profile', protect, async (req, res) => {
  try {
    if (req.userType !== 'partner') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const partner = await Partner.findByIdAndUpdate(
      req.user._id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      data: partner
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/partners/properties
// @desc    Get partner's properties
// @access  Private
router.get('/properties', protect, async (req, res) => {
  try {
    if (req.userType !== 'partner') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const properties = await Property.find({ owner: req.user._id })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: properties.length,
      data: properties
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/partners/contact-requests
// @desc    Get contact requests for partner's properties
// @access  Private
router.get('/contact-requests', protect, async (req, res) => {
  try {
    if (req.userType !== 'partner') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const contactRequests = await ContactRequest.find({ owner: req.user._id })
      .populate('user', 'name email phone')
      .populate('property', 'title propertyType location images')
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

// @route   PUT /api/partners/contact-requests/:id
// @desc    Update contact request status
// @access  Private
router.put('/contact-requests/:id', protect, async (req, res) => {
  try {
    if (req.userType !== 'partner') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const contactRequest = await ContactRequest.findById(req.params.id);
    
    if (!contactRequest) {
      return res.status(404).json({ message: 'Contact request not found' });
    }

    if (contactRequest.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { status } = req.body;
    
    if (status === 'viewed') {
      contactRequest.status = 'viewed';
      contactRequest.viewedAt = new Date();
    } else if (status === 'contacted') {
      contactRequest.status = 'contacted';
      contactRequest.contactedAt = new Date();
    } else if (status === 'rejected') {
      contactRequest.status = 'rejected';
    }

    await contactRequest.save();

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

