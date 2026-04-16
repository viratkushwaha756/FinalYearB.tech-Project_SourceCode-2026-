const express = require('express');
const router = express.Router();
const Package = require('../models/Package');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// @route   GET /api/packages
// @desc    Get all packages
// @access  Public
router.get('/', async (req, res) => {
  try {
    const packages = await Package.find({ isActive: true }).sort({ price: 1 });

    res.json({
      success: true,
      count: packages.length,
      data: packages
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/packages/:id
// @desc    Get single package
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const packageData = await Package.findById(req.params.id);

    if (!packageData) {
      return res.status(404).json({ message: 'Package not found' });
    }

    res.json({
      success: true,
      data: packageData
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/packages/purchase
// @desc    Purchase a package
// @access  Private
router.post('/purchase', protect, async (req, res) => {
  try {
    if (req.userType !== 'user') {
      return res.status(403).json({ message: 'Only users can purchase packages' });
    }

    const { packageId, paymentInfo } = req.body;

    const packageData = await Package.findById(packageId);
    if (!packageData) {
      return res.status(404).json({ message: 'Package not found' });
    }

    const user = await User.findById(req.user._id);

    // Calculate expiry date (30 days from purchase)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    // Add package to user's purchased packages
    user.purchasedPackages.push({
      packageId: packageData._id,
      purchasedAt: new Date(),
      expiresAt: expiresAt,
      contactsRemaining: packageData.features.contactViews
    });

    await user.save();

    res.json({
      success: true,
      message: 'Package purchased successfully',
      data: {
        package: packageData,
        expiresAt: expiresAt,
        contactsRemaining: packageData.features.contactViews
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/packages/user/my-packages
// @desc    Get user's purchased packages
// @access  Private
router.get('/user/my-packages', protect, async (req, res) => {
  try {
    if (req.userType !== 'user') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const user = await User.findById(req.user._id).populate('purchasedPackages.packageId');

    const activePackages = user.purchasedPackages.filter(
      pkg => pkg.expiresAt && pkg.expiresAt > new Date()
    );

    res.json({
      success: true,
      count: activePackages.length,
      data: activePackages
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

