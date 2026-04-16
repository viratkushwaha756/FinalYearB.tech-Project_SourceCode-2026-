const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Property = require('../models/Property');
const User = require('../models/User');
const SiteSetting = require('../models/SiteSetting');
const { protect } = require('../middleware/auth');

async function getEffectiveShortStayConfig(propertyDoc) {
  if (propertyDoc && propertyDoc.shortStayConfig && (propertyDoc.shortStayConfig.hourlyRate != null || propertyDoc.shortStayConfig.oneDayRate != null)) {
    return propertyDoc.shortStayConfig;
  }
  const site = await SiteSetting.findOne().lean();
  return {
    hourlyRate: site?.defaultShortStayHourlyRate ?? 50,
    oneDayRate: site?.defaultShortStayOneDayRate ?? 600
  };
}
const QRCode = require('qrcode');
const crypto = require('crypto');
const PDFDocument = require('pdfkit');
const path = require('path');
const mongoose = require('mongoose');

// Helper: calculate short-stay pricing based on duration and optional property config
function calculateShortStayPrice({ property, from, to }) {
  const start = new Date(from);
  const end = new Date(to);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
    return { hours: 0, amount: 0 };
  }

  const msDiff = end - start;
  const hours = msDiff / (1000 * 60 * 60);

  // Defaults from idea: 6 hours = 300, full day (24h) = 600
  let baseSixHourRate = 300;
  let fullDayRate = 600;

  if (property && property.shortStayConfig) {
    if (typeof property.shortStayConfig.oneDayRate === 'number' && property.shortStayConfig.oneDayRate > 0) {
      fullDayRate = property.shortStayConfig.oneDayRate;
    }
    // If hourlyRate defined, derive 6-hour rate from it
    if (typeof property.shortStayConfig.hourlyRate === 'number' && property.shortStayConfig.hourlyRate > 0) {
      baseSixHourRate = property.shortStayConfig.hourlyRate * 6;
    }
  }

  let amount = 0;
  if (hours <= 6) {
    amount = baseSixHourRate;
  } else if (hours <= 24) {
    amount = fullDayRate;
  } else {
    // For > 24 hours, simple multiple of full-day rate
    const days = Math.ceil(hours / 24);
    amount = days * fullDayRate;
  }

  return { hours, amount };
}

// Helper: compute short-stay availability status (green/yellow/red) using existing bookings
async function getShortStayAvailability({ propertyId, from, to }) {
  const start = new Date(from);
  const end = new Date(to);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
    return { status: 'unavailable', capacity: 0, booked: 0 };
  }

  let propertyDoc = null;
  if (mongoose.Types.ObjectId.isValid(propertyId)) {
    propertyDoc = await Property.findById(propertyId).lean();
  }

  // Derive a simple capacity: number of available rooms or fallback to 5
  let capacity = 5;
  if (propertyDoc && Array.isArray(propertyDoc.rooms) && propertyDoc.rooms.length > 0) {
    const availableRooms = propertyDoc.rooms.filter(r => r.available !== false);
    capacity = availableRooms.length || propertyDoc.rooms.length;
  }

  // Only active stays count toward occupancy; completed/cancelled = room vacated
  const overlappingBookings = await Booking.countDocuments({
    property: propertyId,
    'shortStay.isShortStay': true,
    'shortStay.from': { $lt: end },
    'shortStay.to': { $gt: start },
    status: { $in: ['pending', 'confirmed'] }
  });

  let status = 'available';
  if (capacity <= 0) {
    status = 'unavailable';
  } else {
    const loadFactor = overlappingBookings / capacity;
    if (loadFactor <= 0) {
      status = 'available';
    } else if (loadFactor < 1) {
      status = 'limited';
    } else {
      status = 'full';
    }
  }

  return { status, capacity, booked: overlappingBookings };
}

// Helper: get availability by date in time slots for chart (e.g. 4 x 6h slots)
const SLOT_HOURS = 6;
async function getAvailabilityByDate({ propertyId, date }) {
  const day = new Date(date);
  if (Number.isNaN(day.getTime())) {
    return { slots: [], capacity: 0 };
  }
  day.setHours(0, 0, 0, 0);

  let propertyDoc = null;
  if (mongoose.Types.ObjectId.isValid(propertyId)) {
    propertyDoc = await Property.findById(propertyId).lean();
  }
  let capacity = 5;
  if (propertyDoc && Array.isArray(propertyDoc.rooms) && propertyDoc.rooms.length > 0) {
    const availableRooms = propertyDoc.rooms.filter(r => r.available !== false);
    capacity = availableRooms.length || propertyDoc.rooms.length;
  }

  const slots = [];
  for (let i = 0; i < 24 / SLOT_HOURS; i++) {
    const slotStart = new Date(day);
    slotStart.setHours(i * SLOT_HOURS, 0, 0, 0);
    const slotEnd = new Date(slotStart);
    slotEnd.setHours(slotEnd.getHours() + SLOT_HOURS, 0, 0, 0);

    const occupied = await Booking.countDocuments({
      property: propertyId,
      'shortStay.isShortStay': true,
      'shortStay.from': { $lt: slotEnd },
      'shortStay.to': { $gt: slotStart },
      status: { $in: ['pending', 'confirmed'] }
    });
    const available = Math.max(0, capacity - occupied);
    slots.push({
      label: `${String(slotStart.getHours()).padStart(2, '0')}:00–${String(slotEnd.getHours()).padStart(2, '0')}:00`,
      from: slotStart.toISOString(),
      to: slotEnd.toISOString(),
      available,
      occupied,
      capacity
    });
  }
  return { slots, capacity };
}

// @route   GET /api/bookings/short-stay/availability-by-date
// @desc    Get room availability by date in time slots (for chart)
// @access  Public
router.get('/short-stay/availability-by-date', async (req, res) => {
  try {
    const { propertyId, date } = req.query;
    if (!propertyId || !date) {
      return res.status(400).json({ message: 'propertyId and date (YYYY-MM-DD) required' });
    }
    const data = await getAvailabilityByDate({ propertyId, date });
    return res.json({ success: true, data });
  } catch (error) {
    console.error('Availability-by-date error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/bookings/short-stay/price
// @desc    Calculate price for a one-day / hourly stay (public - no login required)
// @access  Public
router.post('/short-stay/price', async (req, res) => {
  try {
    const { property: propertyId, from, to } = req.body;
    let propertyDoc = null;
    if (mongoose.Types.ObjectId.isValid(propertyId)) {
      propertyDoc = await Property.findById(propertyId).lean();
    }
    const effectiveConfig = await getEffectiveShortStayConfig(propertyDoc);
    const propertyForPricing = propertyDoc ? { ...propertyDoc, shortStayConfig: effectiveConfig } : { shortStayConfig: effectiveConfig };
    const { hours, amount } = calculateShortStayPrice({ property: propertyForPricing, from, to });

    return res.json({
      success: true,
      data: {
        hours,
        amount
      }
    });
  } catch (error) {
    console.error('Short-stay price error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/bookings/short-stay/check-availability
// @desc    Check short-stay availability & status colour (public - no login required)
// @access  Public
router.post('/short-stay/check-availability', async (req, res) => {
  try {
    const { property: propertyId, from, to } = req.body;
    const info = await getShortStayAvailability({ propertyId, from, to });

    return res.json({
      success: true,
      data: info
    });
  } catch (error) {
    console.error('Short-stay availability error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/bookings/short-stay
// @desc    Create a new one-day / hourly (short-stay) booking
// @access  Private
router.post('/short-stay', protect, async (req, res) => {
  try {
    if (req.userType !== 'user') {
      return res.status(403).json({ message: 'Only users can create bookings' });
    }

    const {
      property: propertyId,
      room,
      from,
      to,
      guests,
      contactInfo,
      remarks,
      propertyData: frontendPropertyData
    } = req.body;

    const start = new Date(from);
    const end = new Date(to);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      return res.status(400).json({ message: 'Invalid short-stay time range' });
    }

    // Optional: basic availability check
    const availability = await getShortStayAvailability({ propertyId, from, to });
    if (availability.status === 'full') {
      return res.status(409).json({ message: 'Selected time slot is fully booked. Please choose another time.' });
    }

    // Load property for pricing if available
    let propertyDoc = null;
    if (mongoose.Types.ObjectId.isValid(propertyId)) {
      propertyDoc = await Property.findById(propertyId);
    }
    const effectiveConfig = await getEffectiveShortStayConfig(propertyDoc && propertyDoc.toObject ? propertyDoc.toObject() : propertyDoc);
    const propertyForPricing = propertyDoc ? { ...(propertyDoc.toObject ? propertyDoc.toObject() : propertyDoc), shortStayConfig: effectiveConfig } : { shortStayConfig: effectiveConfig };
    const pricing = calculateShortStayPrice({ property: propertyForPricing, from, to });
    const durationHours = pricing.hours;
    const totalAmount = pricing.amount;

    // Derive basic date-only check-in/out for compatibility with existing flows
    const checkIn = new Date(start);
    checkIn.setHours(0, 0, 0, 0);
    const checkOut = new Date(end);
    checkOut.setHours(23, 59, 59, 999);

    // Determine room info if property exists
    let roomData = null;
    let roomType = '';
    if (propertyDoc && propertyDoc.rooms && propertyDoc.rooms.length > 0) {
      if (room && room.toString().match(/^[0-9a-fA-F]{24}$/)) {
        roomData = propertyDoc.rooms.find(r => r._id && r._id.toString() === room.toString());
      } else if (room !== '' && room !== null && room !== undefined) {
        const roomIndex = parseInt(room);
        if (!isNaN(roomIndex) && roomIndex >= 0 && roomIndex < propertyDoc.rooms.length) {
          roomData = propertyDoc.rooms[roomIndex];
        }
      }
      if (!roomData && propertyDoc.rooms.length > 0) {
        roomData = propertyDoc.rooms[0];
      }
      if (roomData) {
        roomType = roomData.roomType || `Room ${propertyDoc.rooms.indexOf(roomData) + 1}`;
      }
    } else if (frontendPropertyData) {
      roomType = frontendPropertyData.propertyType || 'Short Stay Room';
    } else {
      roomType = 'Short Stay Room';
    }

    // Generate unique booking reference & QR code (reuse monthly logic)
    const bookingReference = 'BK' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
    const qrToken = crypto.randomBytes(32).toString('hex');
    const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify-payment/${qrToken}/${bookingReference}`;
    const qrCodeDataURL = await QRCode.toDataURL(verificationUrl);

    const booking = await Booking.create({
      user: req.user._id,
      property: propertyId,
      room: {
        roomType,
        roomId: roomData ? (roomData._id ? roomData._id.toString() : room) : (room || 'short_stay')
      },
      bookingType: 'short_stay',
      shortStay: {
        isShortStay: true,
        from: start,
        to: end,
        durationHours,
        pricingMode: durationHours <= 24 ? 'hourly' : 'daily'
      },
      checkIn,
      checkOut,
      guests: guests || 1,
      totalAmount,
      contactInfo,
      remarks,
      bookingReference,
      qrCode: {
        data: qrCodeDataURL,
        token: qrToken,
        generatedAt: new Date()
      }
    });

    // Populate safely:
    // - If property is a real Mongo ObjectId, we can populate Property
    // - If property is a hardcoded string like "2", populate would throw a CastError
    let populatedBooking = booking;
    try {
      const canPopulateProperty = mongoose.Types.ObjectId.isValid(propertyId);

      let q = Booking.findById(booking._id).populate('user', 'name email phone');
      if (canPopulateProperty) {
        q = q.populate('property', 'title propertyType location images');
      }

      const doc = await q.lean();
      if (!canPopulateProperty) {
        // Attach frontend property snapshot for UI (Home uses hardcoded properties)
        doc.property = frontendPropertyData || { _id: propertyId };
      }

      populatedBooking = doc;
    } catch (populateError) {
      console.error('Short-stay populate error:', populateError);
      // Fallback: return raw booking + frontend property snapshot
      populatedBooking = booking.toObject ? booking.toObject() : booking;
      if (frontendPropertyData) {
        populatedBooking.property = frontendPropertyData;
      }
    }

    return res.status(201).json({
      success: true,
      data: populatedBooking
    });
  } catch (error) {
    console.error('Short-stay booking error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/bookings
// @desc    Create a new (monthly) booking
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    if (req.userType !== 'user') {
      return res.status(403).json({ message: 'Only users can create bookings' });
    }

    const { property, room, checkIn, checkOut, guests, contactInfo, remarks, propertyData: frontendPropertyData } = req.body;

    // Calculate total amount (simplified)
    const days = Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24));
    
    // Check if property ID is valid MongoDB ObjectId
    let propertyData = null;
    let totalAmount = 0;
    let roomData = null;
    let roomType = '';

    if (mongoose.Types.ObjectId.isValid(property)) {
      // Try to find property in database
      propertyData = await Property.findById(property);
    }

    // If property not found in DB, use frontend property data or calculate default
    if (!propertyData) {
      // Use frontend property data if provided, or calculate default amount
      if (frontendPropertyData && frontendPropertyData.priceRange) {
        totalAmount = (frontendPropertyData.priceRange.min || 10000) * days;
        roomType = frontendPropertyData.propertyType || 'Standard Room';
      } else {
        // Default calculation: ₹10,000 per month (30 days)
        const monthlyRate = 10000;
        totalAmount = Math.ceil((monthlyRate / 30) * days);
        roomType = 'Standard Room';
      }
    } else {
      // Property found in database - use existing logic
      if (propertyData.rooms && propertyData.rooms.length > 0) {
        if (room && room.toString().match(/^[0-9a-fA-F]{24}$/)) {
          // If room is an ObjectId
          roomData = propertyData.rooms.find(r => r._id && r._id.toString() === room.toString());
        } else if (room !== '' && room !== null && room !== undefined) {
          // If room is an index
          const roomIndex = parseInt(room);
          if (!isNaN(roomIndex) && roomIndex >= 0 && roomIndex < propertyData.rooms.length) {
            roomData = propertyData.rooms[roomIndex];
          }
        }
        if (!roomData && propertyData.rooms.length > 0) {
          // Default to first room if no match found
          roomData = propertyData.rooms[0];
        }
        if (roomData) {
          roomType = roomData.roomType || `Room ${propertyData.rooms.indexOf(roomData) + 1}`;
        }
      }
      totalAmount = roomData ? roomData.price * days : (propertyData.priceRange?.min || propertyData.price || 10000) * days;
    }

    // Generate unique booking reference
    const bookingReference = 'BK' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
    
    // Generate QR code token for verification
    const qrToken = crypto.randomBytes(32).toString('hex');
    
    // Create verification URL for automatic payment verification after QR scan
    const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify-payment/${qrToken}/${bookingReference}`;
    
    // Generate QR code with verification URL (for automatic verification after payment)
    const qrCodeDataURL = await QRCode.toDataURL(verificationUrl);

    // Create booking - allow property to be string ID even if not in DB
    const booking = await Booking.create({
      user: req.user._id,
      property: property, // Can be string ID or ObjectId
      room: {
        roomType: roomType,
        roomId: roomData ? (roomData._id ? roomData._id.toString() : room) : (room || 'default')
      },
      checkIn,
      checkOut,
      guests: guests || 1,
      totalAmount,
      contactInfo,
      remarks,
      bookingReference,
      qrCode: {
        data: qrCodeDataURL,
        token: qrToken,
        generatedAt: new Date()
      }
    });

    // Populate safely (avoid CastError when property is a hardcoded string like "2")
    let populatedBooking;
    try {
      const canPopulateProperty = mongoose.Types.ObjectId.isValid(property);

      let q = Booking.findById(booking._id).populate('user', 'name email phone');
      if (canPopulateProperty) {
        q = q.populate('property', 'title propertyType location images');
      }

      const doc = await q.lean();
      if (!canPopulateProperty) {
        doc.property = frontendPropertyData || { _id: property };
      }

      populatedBooking = doc;
    } catch (populateError) {
      // Fallback: booking + mock property/user snapshots
      populatedBooking = booking.toObject();
      populatedBooking.property = frontendPropertyData
        ? {
            _id: property,
            title: frontendPropertyData.title || 'Property',
            propertyType: frontendPropertyData.propertyType || 'pg',
            location: frontendPropertyData.location || {},
            images: frontendPropertyData.images || []
          }
        : { _id: property, title: 'Property', propertyType: 'pg', location: {}, images: [] };
      populatedBooking.user = {
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone
      };
    }

    res.status(201).json({
      success: true,
      data: populatedBooking
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Helper: safely populate user on bookings (avoids CastError when user ref is invalid e.g. "USER_OBJECT_ID")
async function attachUsersToBookings(bookings) {
  const rawList = Array.isArray(bookings) ? bookings.map(b => (b && b.toObject) ? b.toObject() : b) : [];
  const userIds = [...new Set(rawList.map(b => b && b.user).filter(Boolean))];
  const validUserIds = userIds.filter(id => mongoose.Types.ObjectId.isValid(id) && String(id).length === 24);
  const users = validUserIds.length ? await User.find({ _id: { $in: validUserIds } }).select('name email phone').lean() : [];
  const userMap = new Map(users.map(u => [u._id.toString(), u]));
  return rawList.map(b => {
    const uid = b.user;
    const user = (uid && userMap.get(String(uid))) || null;
    return { ...b, user: user || { _id: uid, name: 'Unknown', email: '—', phone: '—' } };
  });
}

// @route   GET /api/bookings
// @desc    Get user's bookings
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    let bookings;
    
    if (req.userType === 'user') {
      bookings = await Booking.find({ user: req.user._id })
        .sort({ createdAt: -1 });
    } else if (req.userType === 'partner') {
      const properties = await Property.find({ owner: req.user._id });
      const propertyIds = properties.map(p => p._id);
      bookings = await Booking.find({ property: { $in: propertyIds } })
        .sort({ createdAt: -1 });
    } else if (req.userType === 'admin' || req.user?.role === 'admin') {
      bookings = await Booking.find().sort({ createdAt: -1 });
    } else {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Manually attach users (avoids CastError for invalid user refs)
    const withUsers = await attachUsersToBookings(bookings);

    // Handle property population manually for hardcoded IDs
    const bookingsWithProperty = await Promise.all(withUsers.map(async (bookingObj) => {
      if (mongoose.Types.ObjectId.isValid(bookingObj.property)) {
        try {
          bookingObj.property = await Property.findById(bookingObj.property)
            .select('title propertyType location images owner')
            .populate('owner', 'name email phone')
            .lean();
        } catch (err) {
          bookingObj.property = null;
        }
      } else {
        bookingObj.property = { title: `Property #${bookingObj.property}`, _id: bookingObj.property };
      }
      return bookingObj;
    }));

    res.json({
      success: true,
      count: bookingsWithProperty.length,
      data: bookingsWithProperty
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/bookings/:id
// @desc    Get single booking
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const bookingObj = booking.toObject();
    const userId = booking.user && booking.user.toString ? booking.user.toString() : booking.user;

    // Check authorization (handle invalid user ref)
    if (req.userType === 'user' && userId !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Attach user safely (avoid CastError for invalid refs)
    if (mongoose.Types.ObjectId.isValid(userId)) {
      try {
        const user = await User.findById(userId).select('name email phone').lean();
        bookingObj.user = user || { _id: userId, name: 'Unknown', email: '—', phone: '—' };
      } catch (err) {
        bookingObj.user = { _id: userId, name: 'Unknown', email: '—', phone: '—' };
      }
    } else {
      bookingObj.user = { _id: userId, name: 'Unknown', email: '—', phone: '—' };
    }

    if (mongoose.Types.ObjectId.isValid(booking.property)) {
      try {
        bookingObj.property = await Property.findById(booking.property)
          .select('title propertyType location images owner')
          .populate('owner', 'name email phone')
          .lean();
        if (req.userType === 'partner' && bookingObj.property?.owner?._id?.toString() !== req.user._id.toString()) {
          return res.status(403).json({ message: 'Not authorized' });
        }
      } catch (err) {
        bookingObj.property = null;
      }
    } else {
      bookingObj.property = null;
    }

    res.json({
      success: true,
      data: bookingObj
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/bookings/:id
// @desc    Update booking status
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check authorization
    if (req.userType === 'user' && booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Check partner authorization if property is valid ObjectId
    if (req.userType === 'partner') {
      if (mongoose.Types.ObjectId.isValid(booking.property)) {
        try {
          const property = await Property.findById(booking.property);
          if (property && property.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
          }
        } catch (err) {
          // Property not found, skip authorization check for hardcoded IDs
        }
      }
    }

    const { status, payment } = req.body;

    if (status) {
      booking.status = status;
    }

    if (payment) {
      booking.payment = { ...booking.payment, ...payment };
      if (payment.status === 'paid') {
        booking.payment.paidAt = new Date();
      }
    }

    await booking.save();

    res.json({
      success: true,
      data: booking
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/bookings/:id
// @desc    Delete/cancel a booking (user's own, partner's property, or admin)
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const isAdmin = req.userType === 'admin' || req.user?.role === 'admin';
    const userId = booking.user && booking.user.toString ? booking.user.toString() : booking.user;
    const isOwnerUser = req.userType === 'user' && userId === req.user._id.toString();

    let isPartnerOwner = false;
    if (req.userType === 'partner' && mongoose.Types.ObjectId.isValid(booking.property)) {
      const property = await Property.findById(booking.property);
      if (property && property.owner && property.owner.toString() === req.user._id.toString()) {
        isPartnerOwner = true;
      }
    }

    if (!isAdmin && !isOwnerUser && !isPartnerOwner) {
      return res.status(403).json({ message: 'Not authorized to delete this booking' });
    }

    await Booking.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Booking removed successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/bookings/verify-payment/:token/:ref
// @desc    Auto-verify payment via QR code link (public access)
// @access  Public (for QR code verification link)
router.get('/verify-payment/:token/:ref', async (req, res) => {
  try {
    const { token, ref } = req.params;

    if (!token || !ref) {
      return res.status(400).json({ 
        success: false,
        message: 'Token and booking reference are required' 
      });
    }

    const booking = await Booking.findOne({ 
      bookingReference: ref,
      'qrCode.token': token 
    });

    if (!booking) {
      return res.status(404).json({ 
        success: false,
        message: 'Invalid verification link or booking not found' 
      });
    }

    if (booking.isConfirmed) {
      return res.status(200).json({
        success: true,
        message: 'Payment already verified and booking confirmed',
        data: {
          bookingId: booking._id,
          bookingReference: booking.bookingReference,
          isConfirmed: true
        }
      });
    }

    // Auto-verify payment and confirm booking
    booking.payment = {
      ...(booking.payment || {}),
      status: 'paid',
      paidAt: new Date(),
      method: 'upi_qr',
      verifiedAt: new Date()
    };
    
    booking.isConfirmed = true;
    booking.status = 'confirmed';
    booking.confirmedAt = new Date();
    
    await booking.save();

    res.json({
      success: true,
      message: 'Payment verified successfully! Booking confirmed.',
      data: {
        bookingId: booking._id,
        bookingReference: booking.bookingReference,
        isConfirmed: true
      }
    });
  } catch (error) {
    console.error('Error auto-verifying payment:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
});

// @route   POST /api/bookings/verify-qr
// @desc    Verify QR code and confirm booking
// @access  Public (for QR scanning)
router.post('/verify-qr', async (req, res) => {
  try {
    const { token, bookingReference } = req.body;

    if (!token || !bookingReference) {
      return res.status(400).json({ message: 'Token and booking reference are required' });
    }

    const booking = await Booking.findOne({ 
      bookingReference,
      'qrCode.token': token 
    });

    if (!booking) {
      return res.status(404).json({ message: 'Invalid QR code or booking not found' });
    }

    if (booking.isConfirmed) {
      return res.status(200).json({
        success: true,
        message: 'Booking already confirmed',
        data: booking
      });
    }

    // Confirm booking
    booking.isConfirmed = true;
    booking.status = 'confirmed';
    booking.confirmedAt = new Date();
    await booking.save();

    res.json({
      success: true,
      message: 'Booking confirmed successfully',
      data: booking
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/bookings/admin/all
// @desc    Get all bookings for admin
// @access  Private (Admin only)
router.get('/admin/all', protect, async (req, res) => {
  try {
    if (req.userType !== 'admin' && req.user?.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const rawBookings = await Booking.find().sort({ createdAt: -1 }).lean();

    const propertyObjectIds = rawBookings
      .map(b => b.property)
      .filter(p => mongoose.Types.ObjectId.isValid(p))
      .map(p => new mongoose.Types.ObjectId(p));

    const [props, withUsers] = await Promise.all([
      Property.find({ _id: { $in: propertyObjectIds } })
        .select('title propertyType location images owner')
        .lean(),
      attachUsersToBookings(rawBookings)
    ]);

    const propMap = new Map(props.map(p => [p._id.toString(), p]));

    const bookings = withUsers.map(b => {
      const p = b.property;
      const booking = { ...b };
      if (mongoose.Types.ObjectId.isValid(p)) {
        booking.property = propMap.get(p.toString()) || null;
      }
      return booking;
    });

    res.json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/bookings/:id/verify-payment
// @desc    Manually verify payment and confirm booking
// @access  Private
router.post('/:id/verify-payment', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ 
        success: false,
        message: 'Booking not found' 
      });
    }

    // Check authorization - only the user who made the booking can verify payment
    if (req.userType === 'user' && booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        success: false,
        message: 'Not authorized to verify this payment' 
      });
    }

    // Check if already confirmed
    if (booking.isConfirmed) {
      return res.status(200).json({
        success: true,
        message: 'Payment already verified and booking confirmed',
        data: booking
      });
    }

    // Mark payment as paid and confirm booking
    booking.payment = {
      ...(booking.payment || {}),
      status: 'paid',
      paidAt: new Date(),
      method: 'upi_qr',
      verifiedBy: req.user._id,
      verifiedAt: new Date()
    };
    
    booking.isConfirmed = true;
    booking.status = 'confirmed';
    booking.confirmedAt = new Date();
    
    await booking.save();

    res.json({
      success: true,
      message: 'Payment verified successfully. Booking confirmed!',
      data: booking
    });
  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
});

// @route   GET /api/bookings/:id/receipt
// @desc    Generate PDF receipt for booking
// @access  Private
router.get('/:id/receipt', protect, async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const booking = await Booking.findById(req.params.id)
      .populate('user', 'name email phone');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check authorization
    if (req.userType === 'user' && booking.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (!booking.isConfirmed) {
      return res.status(400).json({ message: 'Booking not confirmed yet' });
    }

    // Handle property data - try to populate if valid ObjectId, otherwise use stored data
    let propertyData = null;
    if (mongoose.Types.ObjectId.isValid(booking.property)) {
      try {
        propertyData = await Property.findById(booking.property)
          .select('title propertyType location')
          .populate('owner', 'name email phone');
      } catch (err) {
        // Property not found in DB, use default
        propertyData = null;
      }
    }

    // Generate professional colorful PDF receipt
    const doc = new PDFDocument({ margin: 40, size: 'A4' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Booking_${booking.bookingReference}.pdf"`);

    doc.pipe(res);

    const brandGreen = '#0a7a3c';
    const brandTeal = '#0d9488';
    const sectionBg = '#f1f5f9';
    const headingDark = '#1e293b';
    const textMuted = '#475569';
    const successGreen = '#059669';

    let y = 40;

    // Header strip – brand bar
    doc.fillColor(brandGreen).rect(0, 0, doc.page.width, 72).fill();
    doc.fillColor('#ffffff').fontSize(22).font('Helvetica-Bold').text('IntelliHOST', 40, 22);
    doc.fontSize(10).font('Helvetica').text('Hospitality People Limited', 40, 48);
    doc.fontSize(14).text('BOOKING RECEIPT', 40, 58, { width: doc.page.width - 80, align: 'right' });
    y = 88;

    // Booking reference & status box
    doc.fillColor(sectionBg).strokeColor(brandGreen).rect(40, y, doc.page.width - 80, 36).fillAndStroke();
    doc.fillColor(headingDark).fontSize(11).font('Helvetica-Bold').text('Reference:', 52, y + 10);
    doc.fillColor(textMuted).font('Helvetica').text(booking.bookingReference || 'N/A', 120, y + 10);
    doc.fillColor(headingDark).font('Helvetica-Bold').text('Status:', 52, y + 24);
    doc.fillColor(successGreen).text((booking.status || 'confirmed').toUpperCase(), 120, y + 24);
    doc.fillColor(headingDark).font('Helvetica-Bold').text('Confirmed at:', 280, y + 10);
    doc.fillColor(textMuted).font('Helvetica').text(booking.confirmedAt ? new Date(booking.confirmedAt).toLocaleString() : 'N/A', 360, y + 10);
    y += 52;

    const section = (title, rows) => {
      doc.fillColor(brandTeal).rect(40, y, doc.page.width - 80, 22).fill();
      doc.fillColor('#ffffff').fontSize(11).font('Helvetica-Bold').text(title, 52, y + 6);
      y += 28;
      doc.fillColor('#ffffff').strokeColor('#e2e8f0').rect(40, y, doc.page.width - 80, rows.length * 18 + 16).fillAndStroke();
      rows.forEach(([label, value], i) => {
        doc.fillColor(textMuted).font('Helvetica').fontSize(10).text(label, 52, y + 10 + i * 18);
        doc.fillColor(headingDark).text(String(value || '—'), 180, y + 10 + i * 18, { width: doc.page.width - 240 });
      });
      y += rows.length * 18 + 24;
    };

    const customerName = booking.contactInfo?.name || (booking.user && booking.user.name) || 'N/A';
    const customerEmail = booking.contactInfo?.email || (booking.user && booking.user.email) || 'N/A';
    const customerPhone = booking.contactInfo?.phone || (booking.user && booking.user.phone) || 'N/A';
    section('CUSTOMER DETAILS', [
      ['Name', customerName],
      ['Email', customerEmail],
      ['Phone', customerPhone]
    ]);

    const propTitle = propertyData ? (propertyData.title || 'N/A') : `Property #${booking.property}`;
    const propType = propertyData ? (propertyData.propertyType || '—') : 'Property';
    const loc = propertyData?.location;
    const locStr = loc ? [loc.address, loc.city, loc.state].filter(Boolean).join(', ') : '—';
    section('PROPERTY DETAILS', [
      ['Property', propTitle],
      ['Type', propType],
      ['Location', locStr]
    ]);

    const days = Math.ceil((new Date(booking.checkOut) - new Date(booking.checkIn)) / (1000 * 60 * 60 * 24));
    const isShortStay = booking.shortStay?.isShortStay;
    const checkInStr = isShortStay && booking.shortStay?.from
      ? new Date(booking.shortStay.from).toLocaleString()
      : new Date(booking.checkIn).toLocaleDateString();
    const checkOutStr = isShortStay && booking.shortStay?.to
      ? new Date(booking.shortStay.to).toLocaleString()
      : new Date(booking.checkOut).toLocaleDateString();
    section('BOOKING DETAILS', [
      ['Check-in', checkInStr],
      ['Check-out', checkOutStr],
      ['Guests', booking.guests],
      ['Duration', isShortStay ? `${(booking.shortStay?.durationHours || 0).toFixed(1)} hours` : `${days} day(s)`]
    ]);

    doc.fillColor(brandTeal).rect(40, y, doc.page.width - 80, 22).fill();
    doc.fillColor('#ffffff').fontSize(11).font('Helvetica-Bold').text('PAYMENT DETAILS', 52, y + 6);
    y += 28;
    doc.fillColor('#ffffff').strokeColor('#e2e8f0').rect(40, y, doc.page.width - 80, 72).fillAndStroke();
    doc.fillColor(textMuted).font('Helvetica').fontSize(10).text('Total Amount', 52, y + 10);
    doc.fillColor(successGreen).font('Helvetica-Bold').fontSize(14).text(`₹${booking.totalAmount}`, 180, y + 6);
    doc.fillColor(textMuted).font('Helvetica').fontSize(10).text('Payment Status', 52, y + 32);
    doc.fillColor(headingDark).text((booking.payment?.status || 'PENDING').toUpperCase(), 180, y + 32);
    if (booking.payment?.paidAt) {
      doc.fillColor(textMuted).text('Paid at', 52, y + 48);
      doc.fillColor(headingDark).text(new Date(booking.payment.paidAt).toLocaleString(), 180, y + 48);
    }
    if (booking.remarks) {
      doc.fillColor(textMuted).text('Remarks', 52, y + 56);
      doc.fillColor(headingDark).text(booking.remarks, 180, y + 56, { width: doc.page.width - 240 });
    }
    y += 88;

    // Footer
    doc.fillColor(textMuted).fontSize(9).font('Helvetica')
      .text('Thank you for choosing IntelliHOST. For queries: info@intellihost.in | 9998882000', 40, y, { align: 'center', width: doc.page.width - 80 });

    // Mark receipt as generated
    booking.receiptGenerated = true;
    await booking.save();

    doc.end();
  } catch (error) {
    console.error('Error generating receipt:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

