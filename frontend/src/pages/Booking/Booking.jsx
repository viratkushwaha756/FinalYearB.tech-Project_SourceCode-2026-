import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../utils/api';
import { QRCodeSVG } from 'qrcode.react';
import jsPDF from 'jspdf';
import LoginModal from '../../components/LoginModal/LoginModal';
import { getBedroomImage } from '../../utils/imageUtils';
import './Booking.css';

const Booking = () => {
  const { propertyId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, userType } = useContext(AuthContext);
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [bookingData, setBookingData] = useState(null);
  const [qrData, setQrData] = useState(null);
  const [bookingMode, setBookingMode] = useState('monthly'); // 'monthly' | 'short'
  const [shortStay, setShortStay] = useState({
    from: '',
    to: '',
    pricing: null,
    availability: null,
    checking: false,
    availabilityChart: null,
    chartLoading: false
  });

  const [formData, setFormData] = useState({
    room: '',
    checkIn: '',
    checkOut: '',
    guests: 1,
    contactInfo: {
      name: '',
      phone: '',
      email: ''
    },
    remarks: ''
  });

  useEffect(() => {
    // Detect short-stay mode from query params (if user clicked from property detail)
    const searchParams = new URLSearchParams(location.search);
    const modeFromUrl = searchParams.get('mode');
    const fromParam = searchParams.get('from');
    const toParam = searchParams.get('to');

    if (modeFromUrl === 'short') {
      setBookingMode('short');
      setShortStay(prev => ({
        ...prev,
        from: fromParam || '',
        to: toParam || ''
      }));
    }

    // Always try to load property data first, regardless of login status
    const stateProperty = location.state?.property || location.state?.propertyData;
    const isMongoId = /^[0-9a-fA-F]{24}$/.test(String(propertyId || ''));

    console.log('Booking page loaded:', { propertyId, hasStateProperty: !!stateProperty, isMongoId });

    if (stateProperty) {
      // Use property data passed from PropertyDetail or listing page
      console.log('Using property data from state:', stateProperty.title);
      const withImages = {
        ...stateProperty,
        images: Array.isArray(stateProperty.images) && stateProperty.images.length > 0
          ? stateProperty.images.map((img, idx) => ({
              ...img,
              url: img.url || img.thumbnail || getBedroomImage(idx),
              thumbnail: img.thumbnail || img.url || getBedroomImage(idx)
            }))
          : [{ url: getBedroomImage(0), thumbnail: getBedroomImage(0) }]
      };
      setProperty(withImages);
      setLoading(false);
      // When no room categories, set default room so validation passes
      const hasRooms = withImages.rooms && withImages.rooms.length > 0;
      if (!hasRooms) {
        setFormData(prev => ({ ...prev, room: 'default' }));
      }
    } else if (isMongoId) {
      // Fetch from API if MongoDB ID
      console.log('Fetching property from API (MongoDB ID)');
      fetchProperty();
    } else {
      // Fallback: try to fetch anyway
      console.log('Attempting to fetch property (non-MongoDB ID)');
      fetchProperty();
    }

    // Set user info if logged in
    if (user && userType === 'user') {
      setFormData(prev => ({
        ...prev,
        contactInfo: {
          name: user.name || '',
          email: user.email || '',
          phone: user.phone || ''
        }
      }));
    } else {
      // Don't auto-show login modal - let user fill form first
      // Login will be required when they try to submit
    }
  }, [propertyId, user, userType, location.state]);

  // Helper function to construct full image URL
  const getImageUrl = (imagePath) => {
    if (!imagePath) return null;
    // If it's already a full URL, return as is
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    // If it starts with /uploads, prepend backend URL
    if (imagePath.startsWith('/uploads')) {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      return `${API_BASE_URL}${imagePath}`;
    }
    // If it's a relative path from public folder, return as is
    if (imagePath.startsWith('/images')) {
      return imagePath;
    }
    // Otherwise, assume it's from uploads
    const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    return `${API_BASE_URL}/uploads/${imagePath}`;
  };

  const fetchProperty = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/properties/${propertyId}`);
      const propertyData = res.data?.data;
      
      if (!propertyData) {
        throw new Error('Property data not found');
      }
      
      // Process images to ensure proper URLs
      if (propertyData.images && Array.isArray(propertyData.images) && propertyData.images.length > 0) {
        propertyData.images = propertyData.images
          .filter(img => img && (img.url || img.thumbnail))
          .map(img => ({
            ...img,
            url: getImageUrl(img.url) || img.url || getBedroomImage(0),
            thumbnail: getImageUrl(img.thumbnail) || img.thumbnail || getBedroomImage(0)
          }));
      } else {
        // Assign default bedroom image if no images
        propertyData.images = [{ url: getBedroomImage(0), thumbnail: getBedroomImage(0) }];
      }
      
      setProperty(propertyData);
      // When no room categories, set default room so form validation passes
      if (!propertyData.rooms || propertyData.rooms.length === 0) {
        setFormData(prev => ({ ...prev, room: 'default' }));
      }
    } catch (error) {
      console.error('Error fetching property:', error);
      if (error.response?.status === 404) {
        console.error(`Property ${propertyId} not found in database`);
        // Don't navigate away, show error message instead
        alert(`Property not found. The property may have been removed or the ID is invalid.`);
      } else {
        alert('Error loading property. Please try again.');
      }
      // Still set loading to false so page can render
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'radio') {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    } else if (name.startsWith('contactInfo.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        contactInfo: {
          ...prev.contactInfo,
          [field]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check if user is logged in
    if (!user || userType !== 'user') {
      setShowLoginModal(true);
      alert('Please login to complete your booking');
      return;
    }

    // Room: allow 'default' when property has no room categories
    const roomValue = formData.room || (property.rooms && property.rooms.length === 0 ? 'default' : '');
    const checkInVal = formData.checkIn && formData.checkIn.trim();
    const checkOutVal = formData.checkOut && formData.checkOut.trim();

    if (!roomValue || !checkInVal || !checkOutVal) {
      alert('Please fill in all required fields: Room, Check-in date, and Check-out date.');
      return;
    }

    if (bookingMode === 'short') {
      return handleShortStaySubmit();
    }

    try {
      setLoading(true);
      const bookingPayload = {
        property: propertyId,
        room: roomValue === 'default' ? (property.propertyType || 'room') : roomValue,
        checkIn: checkInVal,
        checkOut: checkOutVal,
        guests: parseInt(formData.guests, 10) || 1,
        contactInfo: formData.contactInfo,
        remarks: formData.remarks || ''
      };

      const res = await api.post('/bookings', bookingPayload);
      const booking = res.data.data;
      
      setBookingData(booking);
      
      // Always set QR data so QR section shows (use backend data or generate from booking ref + token)
      const ref = booking.bookingReference || booking._id;
      const token = booking.qrCode?.token || booking._id;
      setQrData({
        bookingReference: ref,
        token: token,
        qrImage: booking.qrCode?.data || null
      });
    } catch (error) {
      console.error('Error creating booking:', error);
      alert(error.response?.data?.message || 'Error creating booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleShortStaySubmit = async () => {
    if (!shortStay.from || !shortStay.to) {
      alert('Please select start and end date/time for your short stay.');
      return;
    }

    try {
      setLoading(true);
      const payload = {
        property: propertyId,
        room: formData.room,
        from: shortStay.from,
        to: shortStay.to,
        guests: parseInt(formData.guests, 10),
        contactInfo: formData.contactInfo,
        remarks: formData.remarks
      };

      const res = await api.post('/bookings/short-stay', payload);
      const booking = res.data.data;
      setBookingData(booking);

      if (booking.qrCode?.data) {
        setQrData({
          bookingReference: booking.bookingReference,
          token: booking.qrCode.token,
          qrImage: booking.qrCode.data
        });
      }
    } catch (error) {
      console.error('Error creating short-stay booking:', error);
      alert(error.response?.data?.message || 'Error creating short-stay booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleShortStayFieldChange = (e) => {
    const { name, value } = e.target;
    setShortStay(prev => ({
      ...prev,
      [name]: value,
      pricing: null,
      availability: null,
      availabilityChart: null
    }));
  };

  const handleCheckShortStayDetails = async () => {
    if (!shortStay.from || !shortStay.to) {
      alert('Please select start and end date/time.');
      return;
    }
    try {
      setShortStay(prev => ({ ...prev, checking: true }));

      const [priceRes, availRes] = await Promise.all([
        api.post('/bookings/short-stay/price', {
          property: propertyId,
          from: shortStay.from,
          to: shortStay.to
        }),
        api.post('/bookings/short-stay/check-availability', {
          property: propertyId,
          from: shortStay.from,
          to: shortStay.to
        })
      ]);

      setShortStay(prev => ({
        ...prev,
        pricing: priceRes.data?.data || null,
        availability: availRes.data?.data || null,
        checking: false,
        chartLoading: true,
        availabilityChart: null
      }));

      const startDate = shortStay.from ? shortStay.from.slice(0, 10) : null;
      if (startDate && propertyId) {
        try {
          const chartRes = await api.get('/bookings/short-stay/availability-by-date', {
            params: { propertyId, date: startDate }
          });
          setShortStay(prev => ({
            ...prev,
            availabilityChart: chartRes.data?.data || null,
            chartLoading: false
          }));
        } catch (chartErr) {
          console.error('Chart data error:', chartErr);
          setShortStay(prev => ({ ...prev, availabilityChart: null, chartLoading: false }));
        }
      } else {
        setShortStay(prev => ({ ...prev, chartLoading: false }));
      }
    } catch (error) {
      console.error('Error checking short-stay details:', error);
      alert(error.response?.data?.message || 'Unable to check availability. Please try again.');
      setShortStay(prev => ({ ...prev, checking: false, chartLoading: false }));
    }
  };

  const handleVerifyQR = async () => {
    if (!qrData) return;

    try {
      setLoading(true);
      const res = await api.post('/bookings/verify-qr', {
        token: qrData.token,
        bookingReference: qrData.bookingReference
      });

      if (res.data.success) {
        alert('Booking confirmed successfully!');
        // Refresh booking data
        const bookingRes = await api.get(`/bookings/${bookingData._id}`);
        setBookingData(bookingRes.data.data);
        generateReceipt(bookingRes.data.data);
      }
    } catch (error) {
      console.error('Error verifying QR:', error);
      alert(error.response?.data?.message || 'Error verifying QR code');
    } finally {
      setLoading(false);
    }
  };

  const generateReceipt = async (booking) => {
    try {
      const response = await api.get(`/bookings/${booking._id}/receipt`, {
        responseType: 'blob'
      });

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Booking_${booking.bookingReference}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error generating receipt:', error);
      alert('Error generating receipt. Please try again.');
    }
  };

  const handleDownloadReceipt = () => {
    if (bookingData && bookingData.isConfirmed) {
      generateReceipt(bookingData);
    }
  };

  // Don't block the form - show LoginModal as overlay if needed
  // The form will be visible and user can fill it, login will be required on submit

  if (loading && !property) {
    return (
      <div className="booking-page">
        <div className="container text-center mt-5 py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading property details...</p>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="booking-page">
        <div className="container text-center mt-5 py-5">
          <h2>Property Not Found</h2>
          <p className="text-muted">The property you're looking for doesn't exist or may have been removed.</p>
          <button 
            className="btn btn-primary mt-3" 
            onClick={() => navigate('/properties')}
          >
            Browse All Properties
          </button>
        </div>
        <LoginModal
          isOpen={showLoginModal}
          onClose={() => setShowLoginModal(false)}
          onLoginSuccess={() => {
            setShowLoginModal(false);
            // Reload property after login
            if (propertyId) {
              fetchProperty();
            }
          }}
        />
      </div>
    );
  }

  // Show QR code and booking success after booking is created
  if (bookingData && qrData) {
    return (
      <div className="booking-page">
        <div className="container mt-5">
          <div className="row justify-content-center">
            <div className="col-md-8">
              <div className="booking-success-card">
                <div className="success-icon">
                  <i className="fas fa-check-circle"></i>
                </div>
                <h2>Booking Created Successfully!</h2>
                <p className="booking-reference">
                  Booking Reference: <strong>{bookingData.bookingReference}</strong>
                </p>

                <div className="qr-code-section">
                  <h3>Scan QR Code to Confirm Booking</h3>
                  <div className="qr-code-container">
                    {qrData.qrImage ? (
                      <img 
                        src={qrData.qrImage} 
                        alt="Booking QR Code" 
                        style={{ maxWidth: '256px', height: 'auto' }}
                      />
                    ) : (
                      <QRCodeSVG 
                        value={JSON.stringify({
                          bookingReference: qrData.bookingReference,
                          token: qrData.token
                        })}
                        size={256}
                        level="H"
                        includeMargin={true}
                      />
                    )}
                  </div>
                  <p className="qr-instructions">
                    Scan this QR code or click the button below to confirm your booking
                  </p>
                  <button 
                    className="btn btn-primary btn-verify-qr"
                    onClick={handleVerifyQR}
                    disabled={bookingData.isConfirmed || loading}
                  >
                    {bookingData.isConfirmed ? 'Booking Confirmed' : 'Verify QR Code'}
                  </button>
                </div>

                {bookingData.isConfirmed && (
                  <div className="booking-confirmed">
                    <h3>✓ Booking Confirmed!</h3>
                    <div className="booking-details">
                      <p><strong>Property:</strong> {property.title}</p>
                      <p><strong>Check-in:</strong> {new Date(bookingData.checkIn).toLocaleDateString()}</p>
                      <p><strong>Check-out:</strong> {new Date(bookingData.checkOut).toLocaleDateString()}</p>
                      <p><strong>Guests:</strong> {bookingData.guests}</p>
                      <p><strong>Total Amount:</strong> ₹{bookingData.totalAmount}</p>
                    </div>
                    <button 
                      className="btn btn-success btn-download-receipt"
                      onClick={handleDownloadReceipt}
                    >
                      <i className="fas fa-download"></i> Download Receipt PDF
                    </button>
                  </div>
                )}

                <div className="booking-actions">
                  <button 
                    className="btn btn-secondary"
                    onClick={() => navigate('/user/bookings')}
                  >
                    View My Bookings
                  </button>
                  <button 
                    className="btn btn-primary"
                    onClick={() => navigate('/properties')}
                  >
                    Browse More Properties
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Booking form
  return (
    <div className="booking-page">
      <div className="page-title">
        <div className="container">
          <h1>Book Room - {property.title}</h1>
        </div>
      </div>

      <div className="container mt-4">
        <div className="row">
          <div className="col-lg-8">
            <div className="booking-form-card">
              <h3>Booking Details</h3>
              
              {/* Login reminder */}
              {(!user || userType !== 'user') && (
                <div className="alert alert-info" style={{ marginBottom: '20px' }}>
                  <i className="fas fa-info-circle"></i> Please fill in your booking details below. You'll need to login before submitting the booking.
                </div>
              )}

              {/* Stay type toggle (monthly vs short stay) */}
              <div className="form-group mb-3">
                <label style={{ fontWeight: '600', marginBottom: '8px' }}>Stay Type</label>
                <div className="d-flex gap-3">
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="bookingMode"
                      id="booking-monthly"
                      value="monthly"
                      checked={bookingMode === 'monthly'}
                      onChange={() => setBookingMode('monthly')}
                    />
                    <label className="form-check-label" htmlFor="booking-monthly">
                      Monthly Stay
                    </label>
                  </div>
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="bookingMode"
                      id="booking-short"
                      value="short"
                      checked={bookingMode === 'short'}
                      onChange={() => setBookingMode('short')}
                    />
                    <label className="form-check-label" htmlFor="booking-short">
                      One-Day / Hourly Stay (New)
                    </label>
                  </div>
                </div>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Select Room Category *</label>
                  {property.rooms && property.rooms.length > 0 ? (
                    <div className="room-categories-selection">
                      {property.rooms.map((room, index) => {
                        // Determine room category type
                        const roomTypeLower = (room.roomType || '').toLowerCase();
                        let categoryType = 'Single';
                        if (roomTypeLower.includes('double') || roomTypeLower.includes('2') || (room.capacity && room.capacity === 2)) {
                          categoryType = 'Double';
                        } else if (roomTypeLower.includes('triple') || roomTypeLower.includes('3') || (room.capacity && room.capacity === 3)) {
                          categoryType = 'Triple';
                        } else if (room.capacity && room.capacity > 3) {
                          categoryType = `Multiple (${room.capacity})`;
                        }
                        
                        return (
                          <div key={room._id || index} className="room-category-option">
                            <input
                              type="radio"
                              name="room"
                              id={`room-${index}`}
                              value={room._id || index}
                              checked={formData.room === (room._id || index.toString())}
                              onChange={handleChange}
                              required
                              disabled={!room.available}
                            />
                            <label htmlFor={`room-${index}`} className={!room.available ? 'disabled' : ''}>
                              <div className="room-option-content">
                                <div className="room-option-header">
                                  <strong>{categoryType} Room</strong>
                                  <span className="room-price">₹{room.price}/month</span>
                                </div>
                                {room.roomType && <div className="room-type">{room.roomType}</div>}
                                {room.capacity && (
                                  <div className="room-capacity">
                                    <i className="fas fa-users"></i> Capacity: {room.capacity} {room.capacity === 1 ? 'person' : 'people'}
                                  </div>
                                )}
                                {room.description && <div className="room-description">{room.description}</div>}
                                {!room.available && <span className="unavailable-badge">Not Available</span>}
                              </div>
                            </label>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <select
                      name="room"
                      className="form-control"
                      value={formData.room}
                      onChange={handleChange}
                      required
                    >
                      <option value="default">
                        {property.propertyType?.toUpperCase() || 'PG'} Room - ₹{property.priceRange?.min || 'N/A'}/month
                      </option>
                    </select>
                  )}
                  {property.rooms && property.rooms.length === 0 && (
                    <small className="form-text text-muted">
                      No specific room categories available. Default {property.propertyType?.toUpperCase() || 'PG'} room will be assigned.
                    </small>
                  )}
                </div>

                <div className="row">
                  <div className="col-md-6">
                    <div className="form-group">
                      <label>Check-in Date *</label>
                      <input
                        type="date"
                        name="checkIn"
                        className="form-control"
                        value={formData.checkIn}
                        onChange={handleChange}
                        min={new Date().toISOString().split('T')[0]}
                        required
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-group">
                      <label>Check-out Date *</label>
                      <input
                        type="date"
                        name="checkOut"
                        className="form-control"
                        value={formData.checkOut}
                        onChange={handleChange}
                        min={formData.checkIn || new Date().toISOString().split('T')[0]}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Short-stay specific date/time inputs and live pricing/availability */}
                {bookingMode === 'short' && (
                  <>
                    <div className="row">
                      <div className="col-md-6">
                        <div className="form-group">
                          <label>Start Date &amp; Time *</label>
                          <input
                            type="datetime-local"
                            name="from"
                            className="form-control"
                            value={shortStay.from}
                            onChange={handleShortStayFieldChange}
                          />
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="form-group">
                          <label>End Date &amp; Time *</label>
                          <input
                            type="datetime-local"
                            name="to"
                            className="form-control"
                            value={shortStay.to}
                            onChange={handleShortStayFieldChange}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={handleCheckShortStayDetails}
                        disabled={shortStay.checking}
                      >
                        {shortStay.checking ? 'Checking...' : 'Check Price & Availability'}
                      </button>
                      {shortStay.pricing && (
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontWeight: 600 }}>
                            Approx. {shortStay.pricing.hours.toFixed(1)} hours
                          </div>
                          <div style={{ color: '#029036', fontWeight: 700 }}>
                            Estimated Rent: ₹{shortStay.pricing.amount}
                          </div>
                          {shortStay.availability && (
                            <div style={{ marginTop: '4px', fontSize: '0.9rem' }}>
                              <span
                                style={{
                                  display: 'inline-block',
                                  width: '10px',
                                  height: '10px',
                                  borderRadius: '50%',
                                  marginRight: '6px',
                                  backgroundColor:
                                    shortStay.availability.status === 'available'
                                      ? '#22c55e'
                                      : shortStay.availability.status === 'limited'
                                      ? '#facc15'
                                      : '#ef4444'
                                }}
                              ></span>
                              {shortStay.availability.status === 'available' && 'Available'}
                              {shortStay.availability.status === 'limited' && 'Limited availability'}
                              {shortStay.availability.status === 'full' && 'Fully booked'}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    {shortStay.chartLoading && (
                      <div className="short-stay-chart-wrap">
                        <p className="short-stay-chart-title">Loading availability…</p>
                      </div>
                    )}
                    {!shortStay.chartLoading && shortStay.availabilityChart?.slots?.length > 0 && (
                      <div className="short-stay-chart-wrap">
                        <p className="short-stay-chart-title">
                          Room availability on {shortStay.from ? shortStay.from.slice(0, 10) : 'selected date'}
                        </p>
                        <div className="short-stay-chart-legend">
                          <span className="short-stay-legend-item available">Available</span>
                          <span className="short-stay-legend-item occupied">Occupied</span>
                        </div>
                        <div className="short-stay-chart-bars">
                          {shortStay.availabilityChart.slots.map((slot, idx) => {
                            const cap = slot.capacity || 1;
                            const availPct = (slot.available / cap) * 100;
                            const occPct = (slot.occupied / cap) * 100;
                            return (
                              <div key={idx} className="short-stay-chart-row">
                                <span className="short-stay-chart-label">{slot.label}</span>
                                <div className="short-stay-chart-bar-track">
                                  <div className="short-stay-chart-bar available" style={{ width: `${availPct}%` }} title={`Available: ${slot.available}`} />
                                  <div className="short-stay-chart-bar occupied" style={{ width: `${occPct}%` }} title={`Occupied: ${slot.occupied}`} />
                                </div>
                                <span className="short-stay-chart-counts">{slot.available}/{slot.capacity}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                    <div className="alert alert-info">
                      Short stay bookings use smart hourly/day pricing (e.g. 6 hours ≈ ₹300, full day ≈ ₹600).
                    </div>
                  </>
                )}

                <div className="form-group">
                  <label>Number of Guests *</label>
                  <input
                    type="number"
                    name="guests"
                    className="form-control"
                    value={formData.guests}
                    onChange={handleChange}
                    min="1"
                    required
                  />
                </div>

                <h4 className="mt-4">Contact Information</h4>

                <div className="form-group">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    name="contactInfo.name"
                    className="form-control"
                    value={formData.contactInfo.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="row">
                  <div className="col-md-6">
                    <div className="form-group">
                      <label>Email *</label>
                      <input
                        type="email"
                        name="contactInfo.email"
                        className="form-control"
                        value={formData.contactInfo.email}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-group">
                      <label>Phone *</label>
                      <input
                        type="tel"
                        name="contactInfo.phone"
                        className="form-control"
                        value={formData.contactInfo.phone}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label>Remarks (Optional)</label>
                  <textarea
                    name="remarks"
                    className="form-control"
                    rows="4"
                    value={formData.remarks}
                    onChange={handleChange}
                    placeholder="Any special requests or notes..."
                  ></textarea>
                </div>

                <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
                  {loading ? 'Processing...' : bookingMode === 'short' ? 'Confirm Short Stay Booking' : 'Confirm Booking'}
                </button>
              </form>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="booking-summary-card">
              <h4>Property Summary</h4>
              <img 
                src={property.images?.[0]?.url || property.images?.[0]?.thumbnail || getBedroomImage(0)} 
                alt={property.title}
                className="property-image"
                onError={(e) => {
                  e.target.src = getBedroomImage(0);
                }}
              />
              <div className="property-info-summary">
                <h5>{property.title}</h5>
                <p><i className="fas fa-map-marker-alt"></i> {property.location?.address}</p>
                <p><i className="fas fa-city"></i> {property.location?.city}</p>
                <p><strong>Type:</strong> {property.propertyType?.toUpperCase()}</p>
                <p><strong>Price Range:</strong> ₹{property.priceRange?.min} - ₹{property.priceRange?.max}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* LOGIN MODAL - Show as overlay, don't block form */}
      <LoginModal
        isOpen={showLoginModal && (!user || userType !== 'user')}
        onClose={() => setShowLoginModal(false)}
        onLoginSuccess={() => {
          setShowLoginModal(false);
          // Auto-fill form with user data after login
          if (user) {
            setFormData(prev => ({
              ...prev,
              contactInfo: {
                name: user.name || '',
                email: user.email || '',
                phone: user.phone || ''
              }
            }));
          }
        }}
        message="Please login to complete your booking. You can fill the form first and login when ready to submit."
      />
    </div>
  );
};

export default Booking;

