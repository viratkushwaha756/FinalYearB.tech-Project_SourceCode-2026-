const express = require('express');
const router = express.Router();
const Requirement = require('../models/Requirement');
const Property = require('../models/Property');
const { protect } = require('../middleware/auth');

// @route   POST /api/requirements
// @desc    Create a new requirement
// @access  Public (can be made private if needed)
router.post('/', async (req, res) => {
  try {
    const requirementData = {
      ...req.body,
      user: req.body.userId || null
    };

    const requirement = await Requirement.create(requirementData);

    // Try to match properties based on requirements
    const matchFilter = {
      isActive: true
    };

    if (requirement.propertyType && requirement.propertyType !== 'all') {
      matchFilter.propertyType = requirement.propertyType;
    }

    if (requirement.location.city) {
      matchFilter['location.city'] = new RegExp(requirement.location.city, 'i');
    }

    if (requirement.accommodationFor) {
      matchFilter.accommodationFor = requirement.accommodationFor;
    }

    if (requirement.budget) {
      matchFilter['priceRange.min'] = {};
      if (requirement.budget.min) {
        matchFilter['priceRange.min'].$gte = requirement.budget.min;
      }
      if (requirement.budget.max) {
        matchFilter['priceRange.min'].$lte = requirement.budget.max;
      }
    }

    const matchedProperties = await Property.find(matchFilter).limit(10);

    requirement.matchedProperties = matchedProperties.map(p => p._id);
    requirement.status = matchedProperties.length > 0 ? 'matched' : 'pending';
    await requirement.save();

    res.status(201).json({
      success: true,
      message: 'Requirement posted successfully',
      data: requirement,
      matchedCount: matchedProperties.length
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/requirements
// @desc    Get all requirements (for admin/partners)
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const requirements = await Requirement.find()
      .populate('user', 'name email phone')
      .populate('matchedProperties', 'title propertyType location images priceRange')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: requirements.length,
      data: requirements
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/requirements/user
// @desc    Get user's requirements
// @access  Private
router.get('/user', protect, async (req, res) => {
  try {
    if (req.userType !== 'user') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const requirements = await Requirement.find({ user: req.user._id })
      .populate('matchedProperties', 'title propertyType location images priceRange')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: requirements.length,
      data: requirements
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/requirements/:id
// @desc    Get single requirement
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const requirement = await Requirement.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('matchedProperties', 'title propertyType location images priceRange');

    if (!requirement) {
      return res.status(404).json({ message: 'Requirement not found' });
    }

    res.json({
      success: true,
      data: requirement
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

