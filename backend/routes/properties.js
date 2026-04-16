const express = require('express');
const router = express.Router();
const Property = require('../models/Property');
const mongoose = require('mongoose');

// ==============================================
// ✅ TEST ROUTE
// ==============================================
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Properties API is working!'
  });
});

// ==============================================
// ✅ LATEST PROPERTIES (for homepage) - FIXED
// ==============================================
router.get('/latest', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 6;
    
    // ACTUALLY FETCH FROM DATABASE
    const properties = await Property.find({ isActive: true })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('owner', 'name email phone');

    res.json({
      success: true,
      count: properties.length,
      data: properties
    });
    
  } catch (error) {
    console.error("❌ Error fetching latest properties:", error);
    res.status(500).json({
      success: false,
      message: "Server error fetching properties"
    });
  }
});

// ==============================================
// ✅ MAIN GET PROPERTIES ROUTE - FIXED
// ==============================================
router.get('/', async (req, res) => {
  try {
    // Build filter object from query params
    const filters = { isActive: true };
    
    // Property type filter
    if (req.query.property_type && req.query.property_type !== 'all') {
      filters.propertyType = req.query.property_type;
    }
    
    // Location filter
    if (req.query.location) {
      filters.$or = [
        { 'location.city': { $regex: req.query.location, $options: 'i' } },
        { 'location.address': { $regex: req.query.location, $options: 'i' } },
        { 'location.state': { $regex: req.query.location, $options: 'i' } }
      ];
    }
    
    // City filter
    if (req.query.city) {
      filters['location.city'] = { $regex: req.query.city, $options: 'i' };
    }
    
    // Accommodation filter
    if (req.query.accommodation_for && req.query.accommodation_for !== 'all') {
      filters.accommodationFor = req.query.accommodation_for;
    }
    
    // Price range filter
    if (req.query.min_price || req.query.max_price) {
      filters.price = {};
      if (req.query.min_price) filters.price.$gte = parseInt(req.query.min_price);
      if (req.query.max_price) filters.price.$lte = parseInt(req.query.max_price);
    }
    
    // Search filter
    if (req.query.search) {
      filters.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } },
        { 'location.city': { $regex: req.query.search, $options: 'i' } },
        { 'location.address': { $regex: req.query.search, $options: 'i' } }
      ];
    }
    
    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;
    
    // Get total count
    const total = await Property.countDocuments(filters);
    
    // Get properties with pagination
    const properties = await Property.find(filters)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('owner', 'name email phone');

    // Format response
    const formattedProperties = properties.map(property => {
      const propertyObj = property.toObject();
      
      // Ensure images array exists
      if (!propertyObj.images || propertyObj.images.length === 0) {
        propertyObj.images = [{ url: '/images/default-property.jpg', alt: 'Property image' }];
      }
      
      // Add formatted address
      if (propertyObj.location) {
        const { address, city, state, pincode } = propertyObj.location;
        propertyObj.formattedAddress = `${address}${city ? `, ${city}` : ''}${state ? `, ${state}` : ''}${pincode ? ` - ${pincode}` : ''}`;
      }
      
      // Add display price
      propertyObj.displayPrice = propertyObj.price || propertyObj.priceRange?.min || 0;
      propertyObj.minPrice = propertyObj.price || propertyObj.priceRange?.min || 0;
      
      return propertyObj;
    });
    
    res.json({
      success: true,
      count: properties.length,
      total: total,
      page: page,
      pages: Math.ceil(total / limit),
      data: formattedProperties
    });
    
  } catch (error) {
    console.error("❌ Error fetching properties:", error);
    res.status(500).json({
      success: false,
      message: "Server error fetching properties"
    });
  }
});

// ==============================================
// ✅ GET SINGLE PROPERTY
// ==============================================
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid property ID format'
      });
    }

    const property = await Property.findById(id)
      .populate('owner', 'name email phone');

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    // Format the property data
    const propertyObj = property.toObject();
    
    // Ensure images array
    if (!propertyObj.images || propertyObj.images.length === 0) {
      propertyObj.images = [{ url: '/images/default-property.jpg', alt: 'Property image' }];
    }
    
    // Add formatted address
    if (propertyObj.location) {
      const { address, city, state, pincode } = propertyObj.location;
      propertyObj.formattedAddress = `${address}${city ? `, ${city}` : ''}${state ? `, ${state}` : ''}${pincode ? ` - ${pincode}` : ''}`;
    }
    
    // Add display price
    propertyObj.displayPrice = propertyObj.price || propertyObj.priceRange?.min || 0;
    propertyObj.minPrice = propertyObj.price || propertyObj.priceRange?.min || 0;

    res.json({
      success: true,
      data: propertyObj
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid property ID'
      });
    }
    
    console.error("❌ Error fetching single property:", error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching property'
    });
  }
});

// ==============================================
// ✅ CREATE TEST PROPERTIES (for development)
// ==============================================
router.post('/create-test', async (req, res) => {
  try {
    if (process.env.NODE_ENV !== 'development') {
      return res.status(403).json({
        success: false,
        message: 'Only available in development mode'
      });
    }

    const testProperties = [
      {
        title: 'Luxury PG for Pune',
        description: 'Beautiful PG with AC, WiFi, and food services. Located near metro station.',    
        price: 12000,
        priceRange: { min: 12000, max: 15000 },
        location: {
          address: '123 Main Street, Safdarjung Enclave',
          city: 'Pune',
          state: 'Maharashtra',
          pincode: '110029'
        },
        propertyType: 'pg',
        accommodationFor: 'female',
        amenities: [
          { name: 'WiFi', available: true, icon: 'wifi' },
          { name: 'AC', available: true, icon: 'ac' },
          { name: 'Food', available: true, icon: 'food' }
        ],
        images: [
          { url: 'a1.JPG', thumbnail: 'a1_thumb.jpg', alt: 'Luxury PG exterior' },
          { url: 'b1.png', thumbnail: 'b1_thumb.png', alt: 'Bedroom' }
        ],
        rating: { average: 4.5, count: 24 },
        isActive: true,
        featured: true
      },
      {
        title: 'Cozy Hostel for Students in Mumbai',
        description: 'Affordable hostel near college campus with study room and common area.',        
        price: 8000,
        priceRange: { min: 8000, max: 10000 },
        location: {
          address: '456 Marine Drive, Andheri West',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400053'
        },
        propertyType: 'hostel',
        accommodationFor: 'both',
        amenities: [
          { name: 'WiFi', available: true, icon: 'wifi' },
          { name: 'Common Room', available: true, icon: 'room' },
          { name: 'Security', available: true, icon: 'security' }
        ],
        images: [
          { url: 'c1.jpeg', thumbnail: 'c1_thumb.jpeg', alt: 'Hostel common area' },
          { url: 'a2.JPG', thumbnail: 'a2_thumb.jpg', alt: 'Hostel rooms' }
        ],
        rating: { average: 4.2, count: 18 },
        isActive: true,
        featured: true
      },
      {
        title: 'Premium Corporate PG in Bangalore',
        description: 'Corporate PG with all amenities for working professionals.',
        price: 15000,
        priceRange: { min: 15000, max: 20000 },
        location: {
          address: '789 Tech Park, Koramangala',
          city: 'Bangalore',
          state: 'Karnataka',
          pincode: '560034'
        },
        propertyType: 'corporate_pg',
        accommodationFor: 'male',
        amenities: [
          { name: 'WiFi', available: true, icon: 'wifi' },
          { name: 'AC', available: true, icon: 'ac' },
          { name: 'Gym', available: true, icon: 'gym' }
        ],
        images: [
          { url: 'b2.png', thumbnail: 'b2_thumb.png', alt: 'Corporate PG' }
        ],
        rating: { average: 4.7, count: 32 },
        isActive: true,
        featured: true
      }
    ];

    // Create owner reference
    const User = require('../models/User');
    let owner = await User.findOne({ email: 'test@example.com' });

    if (!owner) {
      owner = new User({
        name: 'Test Owner',
        email: 'test@example.com',
        phone: '9876543210',
        password: 'password123',
        role: 'host'
      });
      await owner.save();
    }

    // Add owner to properties
    const propertiesWithOwner = testProperties.map(property => ({
      ...property,
      owner: owner._id
    }));

    const createdProperties = await Property.insertMany(propertiesWithOwner);

    res.json({
      success: true,
      message: 'Test properties created successfully',
      count: createdProperties.length,
      data: createdProperties
    });
  } catch (error) {
    console.error("❌ Error creating test properties:", error);
    res.status(500).json({
      success: false,
      message: 'Server error creating test properties'
    });
  }
});

// ==============================================
// ✅ GET FEATURED PROPERTIES
// ==============================================
router.get('/featured', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 8;
    
    const properties = await Property.find({ 
      isActive: true, 
      featured: true 
    })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('owner', 'name email phone');

    res.json({
      success: true,
      count: properties.length,
      data: properties
    });
    
  } catch (error) {
    console.error("❌ Error fetching featured properties:", error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching featured properties'
    });
  }
});

// ==============================================
// ✅ CREATE PROPERTY (Partner/Admin)
// ==============================================
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('partner', 'admin', 'host'), async (req, res) => {
  try {
    const propertyData = req.body;
    
    if (!propertyData.title || !propertyData.propertyType || !propertyData.location?.city) {
      return res.status(400).json({
        success: false,
        message: 'Title, propertyType, and location.city are required'
      });
    }

    const propertyId = propertyData.propertyId || `PROP${Date.now()}`;
    const slug = propertyData.slug || propertyData.title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

    const property = new Property({
      ...propertyData,
      propertyId,
      slug,
      owner: req.user.role === 'admin' ? (propertyData.owner || req.user._id) : req.user._id,
      isActive: propertyData.isActive !== undefined ? propertyData.isActive : true
    });

    await property.save();
    await property.populate('owner', 'name email phone');

    res.status(201).json({
      success: true,
      message: 'Property created successfully',
      data: property
    });
  } catch (error) {
    console.error("❌ Error creating property:", error);
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Property ID or slug already exists'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error creating property',
      error: error.message
    });
  }
});

// ==============================================
// ✅ UPDATE PROPERTY (Owner/Admin)
// ==============================================
router.put('/:id', protect, async (req, res) => {
  try {
    const { id } = req.params;
    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    if (req.user.role !== 'admin' && property.owner.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this property'
      });
    }

    Object.assign(property, req.body);
    await property.save();
    await property.populate('owner', 'name email phone');

    res.json({
      success: true,
      message: 'Property updated successfully',
      data: property
    });
  } catch (error) {
    console.error("❌ Error updating property:", error);
    res.status(500).json({
      success: false,
      message: 'Server error updating property'
    });
  }
});

// ==============================================
// ✅ DELETE PROPERTY (Owner/Admin)
// ==============================================
router.delete('/:id', protect, async (req, res) => {
  try {
    const { id } = req.params;
    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    if (req.user.role !== 'admin' && property.owner.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this property'
      });
    }

    await Property.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Property deleted successfully'
    });
  } catch (error) {
    console.error("❌ Error deleting property:", error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting property'
    });
  }
});

// ==============================================
// ✅ GET PROPERTY TYPES & LOCATIONS (for dropdowns)
// ==============================================
router.get('/meta/types', async (req, res) => {
  try {
    const types = await Property.distinct('propertyType', { isActive: true });
    res.json({ success: true, data: types });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.get('/meta/locations', async (req, res) => {
  try {
    const cities = await Property.distinct('location.city', { isActive: true });
    const states = await Property.distinct('location.state', { isActive: true });
    res.json({ success: true, data: { cities: cities.sort(), states: states.sort() } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;