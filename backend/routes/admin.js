/**
 * Admin/Owner Dashboard Routes
 * Full CRUD for properties, contact submissions, requirements, site content, short-stay, admin register
 */
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Property = require('../models/Property');
const Contact = require('../models/Contact');
const Requirement = require('../models/Requirement');
const Booking = require('../models/Booking');
const User = require('../models/User');
const Admin = require('../models/Admin');

// All routes require admin role
router.use(protect);
router.use(authorize('admin'));

// ==============================================
// DASHBOARD STATS
// ==============================================
router.get('/stats', async (req, res) => {
  try {
    const [properties, bookings, contacts, requirements, users] = await Promise.all([
      Property.countDocuments(),
      Booking.countDocuments(),
      Contact.countDocuments(),
      Requirement.countDocuments(),
      User.countDocuments()
    ]);

    const activeProperties = await Property.countDocuments({ isActive: true });
    const pendingBookings = await Booking.countDocuments({ status: 'pending' });
    const newContacts = await Contact.countDocuments({ status: 'new' });

    res.json({
      success: true,
      data: {
        properties: { total: properties, active: activeProperties },
        bookings: { total: bookings, pending: pendingBookings },
        contacts: { total: contacts, new: newContacts },
        requirements: { total: requirements },
        users: { total: users }
      }
    });
  } catch (error) {
    console.error('[Admin Stats]', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ==============================================
// PROPERTIES MANAGEMENT (Admin CRUD)
// ==============================================
router.get('/properties', async (req, res) => {
  try {
    const { page = 1, limit = 20, search, propertyType, city, isActive } = req.query;
    const filters = {};
    if (search) {
      filters.$or = [
        { title: { $regex: search, $options: 'i' } },
        { 'location.city': { $regex: search, $options: 'i' } }
      ];
    }
    if (propertyType) filters.propertyType = propertyType;
    if (city) filters['location.city'] = city;
    if (isActive !== undefined) filters.isActive = isActive === 'true';

    const properties = await Property.find(filters)
      .populate('owner', 'name email phone')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Property.countDocuments(filters);

    res.json({
      success: true,
      data: properties,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    console.error('[Admin Properties]', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.post('/properties', async (req, res) => {
  try {
    const property = new Property({ ...req.body, owner: req.user._id });
    await property.save();
    await property.populate('owner', 'name email phone');
    res.status(201).json({ success: true, data: property });
  } catch (error) {
    console.error('[Admin Create Property]', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/properties/:id', async (req, res) => {
  try {
    const updateData = { ...req.body };
    
    // Don't allow updating propertyId or slug (they're unique identifiers)
    delete updateData.propertyId;
    delete updateData.slug;
    delete updateData.owner; // Don't allow changing owner via update
    
    // Ensure updatedAt is set
    updateData.updatedAt = new Date();
    
    const property = await Property.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('owner', 'name email phone');
    
    if (!property) {
      return res.status(404).json({ success: false, message: 'Property not found' });
    }
    
    res.json({ success: true, data: property });
  } catch (error) {
    console.error('[Admin Update Property]', error);
    res.status(500).json({ success: false, message: error.message || 'Error updating property' });
  }
});

// Hard delete: completely remove property document
router.delete('/properties/:id', async (req, res) => {
  try {
    const property = await Property.findByIdAndDelete(req.params.id);
    if (!property) {
      return res.status(404).json({ success: false, message: 'Property not found' });
    }
    res.json({ success: true, message: 'Property deleted successfully' });
  } catch (error) {
    console.error('[Admin Delete Property]', error);
    res.status(500).json({ success: false, message: error.message || 'Error deleting property' });
  }
});

// ==============================================
// CONTACT SUBMISSIONS MANAGEMENT
// ==============================================
router.get('/contacts', async (req, res) => {
  try {
    const { page = 1, limit = 50, status } = req.query;
    const filters = {};
    if (status) filters.status = status;

    const contacts = await Contact.find(filters)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Contact.countDocuments(filters);
    res.json({
      success: true,
      data: contacts,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    console.error('[Admin Contacts]', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.put('/contacts/:id', async (req, res) => {
  try {
    const contact = await Contact.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!contact) return res.status(404).json({ success: false, message: 'Contact not found' });
    res.json({ success: true, data: contact });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete('/contacts/:id', async (req, res) => {
  try {
    await Contact.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Contact deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==============================================
// REQUIREMENTS MANAGEMENT
// ==============================================
router.get('/requirements', async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const requirements = await Requirement.find()
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Requirement.countDocuments();
    res.json({
      success: true,
      data: requirements,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    console.error('[Admin Requirements]', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.delete('/requirements/:id', async (req, res) => {
  try {
    await Requirement.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Requirement deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==============================================
// USERS MANAGEMENT (Admin list all users)
// ==============================================
router.get('/users', async (req, res) => {
  try {
    const { page = 1, limit = 50, search, role } = req.query;
    const filters = {};
    if (search) {
      filters.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }
    if (role) filters.role = role;

    const users = await User.find(filters)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .lean();

    const total = await User.countDocuments(filters);

    res.json({
      success: true,
      data: users,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    console.error('[Admin Users]', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ==============================================
// SHORT STAY MANAGEMENT (Admin: list, checkout, cancel)
// ==============================================

// List all short-stay bookings; when admin checks out a booking, room shows vacant on home
router.get('/short-stay/bookings', async (req, res) => {
  try {
    const { page = 1, limit = 30, status, propertyId } = req.query;
    const filter = {
      'shortStay.isShortStay': true
    };
    if (status) filter.status = status;
    if (propertyId && mongoose.Types.ObjectId.isValid(propertyId)) filter.property = propertyId;

    const rawBookings = await Booking.find(filter)
      .sort({ 'shortStay.from': -1, createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .lean();

    const total = await Booking.countDocuments(filter);

    const userIds = [...new Set(rawBookings.map(b => b.user).filter(Boolean))];
    const validUserIds = userIds.filter(id => mongoose.Types.ObjectId.isValid(id) && String(id).length === 24);
    const users = validUserIds.length ? await User.find({ _id: { $in: validUserIds } }).select('name email phone').lean() : [];
    const userMap = new Map(users.map(u => [u._id.toString(), u]));

    const propertyIds = [...new Set(rawBookings.map(b => b.property).filter(p => mongoose.Types.ObjectId.isValid(p)))];
    const properties = propertyIds.length ? await Property.find({ _id: { $in: propertyIds } }).select('title propertyType location').lean() : [];
    const propMap = new Map(properties.map(p => [p._id.toString(), p]));

    const data = rawBookings.map(b => {
      const user = b.user && userMap.get(String(b.user)) ? userMap.get(String(b.user)) : { name: '—', email: '—', phone: '—' };
      const property = mongoose.Types.ObjectId.isValid(b.property) ? (propMap.get(String(b.property)) || null) : { title: `Property #${b.property}`, _id: b.property };
      return {
        ...b,
        user,
        property
      };
    });

    res.json({
      success: true,
      data,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    console.error('[Admin Short-Stay List]', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Checkout: mark short-stay as completed (customer vacated) so room shows available on home
router.put('/short-stay/bookings/:id/checkout', async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      'shortStay.isShortStay': true
    });
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Short-stay booking not found' });
    }
    if (booking.status === 'completed') {
      return res.json({ success: true, data: booking, message: 'Already marked as vacated' });
    }
    if (booking.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Cannot checkout a cancelled booking' });
    }
    booking.status = 'completed';
    booking.updatedAt = new Date();
    await booking.save();
    const updated = await Booking.findById(booking._id).lean();
    res.json({
      success: true,
      data: updated,
      message: 'Room marked as vacated. It will show as available on the Short Stay page.'
    });
  } catch (error) {
    console.error('[Admin Short-Stay Checkout]', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Cancel a short-stay booking (also frees the room)
router.put('/short-stay/bookings/:id/cancel', async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      'shortStay.isShortStay': true
    });
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Short-stay booking not found' });
    }
    if (booking.status === 'cancelled') {
      return res.json({ success: true, data: booking, message: 'Already cancelled' });
    }
    booking.status = 'cancelled';
    booking.updatedAt = new Date();
    await booking.save();
    const updated = await Booking.findById(booking._id).lean();
    res.json({
      success: true,
      data: updated,
      message: 'Booking cancelled. Room will show as available.'
    });
  } catch (error) {
    console.error('[Admin Short-Stay Cancel]', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ==============================================
// ADD ADMIN (register new admin – only existing admin)
// ==============================================
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required' });
    }
    const existing = await Admin.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ success: false, message: 'An admin with this email already exists' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const admin = new Admin({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      phone: (phone || '').trim(),
      role: 'admin'
    });
    await admin.save();
    const out = admin.toObject();
    delete out.password;
    res.status(201).json({
      success: true,
      message: 'Admin registered successfully',
      data: out
    });
  } catch (error) {
    console.error('[Admin Register]', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
