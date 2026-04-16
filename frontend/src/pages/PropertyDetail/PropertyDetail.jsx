import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import LoginModal from '../../components/LoginModal/LoginModal';
import PaymentModal from '../../components/PaymentModal/PaymentModal';
import api from '../../utils/api';
import { getImageUrl } from '../../utils/imageUtils';
import './PropertyDetail.css';

// HARDCODED PROPERTIES DATA - SAME AS HOME.JSX
const HARDCODED_PROPERTIES = {
  '1': {
    _id: '1',
    title: 'Corporate PG for Professionals',
    propertyId: '7891695',
    propertyType: 'corporate_pg',
    description: 'Premium corporate PG with modern amenities including high-speed WiFi, AC rooms, daily housekeeping, and 24/7 security. Perfect for working professionals.',
    priceRange: { min: 12000, max: 15000 },
    location: {
      city: 'Pune',
      address: 'Tech Park Road, Sector 62, Noida',
      state: 'Maharashtra',
      pincode: '201309'
    },
    accommodationFor: 'both',
    amenities: [
      { name: 'WiFi', available: true },
      { name: 'AC', available: true },
      { name: 'Food', available: true },
      { name: 'Laundry', available: true },
      { name: 'Security', available: true },
      { name: 'Power Backup', available: true },
      { name: 'Housekeeping', available: true },
      { name: 'Gym', available: false }
    ],

    rules: [
      'No smoking inside premises',
      'No pets allowed',
      'Visitors allowed till 10 PM only',
      'Maintain cleanliness',
      'Payment within first week of month'
    ],
    featured: true,
    isVerified: true
  },
  '2': {
    _id: '2',
    title: 'Luxury PG for Girls',
    propertyId: '2278639',
    propertyType: 'pg',
    description: 'Safe and secure PG exclusively for girls with 24/7 security, CCTV surveillance, and female wardens. Located in prime South Delhi location.',
    priceRange: { min: 8500, max: 10000 },
    location: {
      city: 'Mumbai',
      address: '123, Safdarjung Enclave, South Delhi',
      state: 'Maharashtra',
      pincode: '110029'
    },
    accommodationFor: 'female',
    amenities: [
      { name: 'WiFi', available: true },
      { name: 'Food', available: true },
      { name: 'Laundry', available: true },
      { name: 'Security', available: true },
      { name: 'CCTV', available: true },
      { name: 'Power Backup', available: true },
      { name: 'Hot Water', available: true }
    ],

    rules: [
      'Female only accommodation',
      'No male visitors allowed',
      'Night curfew at 10 PM',
      'Maintain decorum',
      'No outside food in rooms'
    ],
    featured: true,
    isVerified: true
  },
  '3': {
    _id: '3',
    title: 'Premium Boys PG',
    propertyId: '2815307',
    propertyType: 'pg',
    description: 'Modern PG for boys near Koramangala with gym facility, study room, and high-speed internet. Perfect for students and young professionals.',
    priceRange: { min: 9000, max: 12000 },
    location: {
      city: 'Bangalore',
      address: 'Koramangala, Near Forum Mall',
      state: 'Karnataka',
      pincode: '560034'
    },
    accommodationFor: 'male',
    amenities: [
      { name: 'WiFi', available: true },
      { name: 'AC', available: true },
      { name: 'Gym', available: true },
      { name: 'Study Room', available: true },
      { name: 'Food', available: true },
      { name: 'Laundry', available: true }
    ],

    rules: [
      'Boys only accommodation',
      'No smoking in rooms',
      'Study room timings: 6 AM - 11 PM',
      'Gym timings: 6 AM - 10 PM'
    ],
    featured: true,
    isVerified: true
  },
  '4': {
    _id: '4',
    title: 'Studio Apartment',
    propertyId: '4512367',
    propertyType: 'studio',
    description: 'Fully furnished studio apartment near Andheri metro station. Includes kitchenette, attached bathroom, and all basic amenities.',
    priceRange: { min: 15000, max: 20000 },
    location: {
      city: 'Mumbai',
      address: 'Andheri West, Near Metro Station',
      state: 'Maharashtra',
      pincode: '400053'
    },
    accommodationFor: 'both',
    amenities: [
      { name: 'WiFi', available: true },
      { name: 'AC', available: true },
      { name: 'Kitchen', available: true },
      { name: 'Furniture', available: true },
      { name: 'Parking', available: true },
      { name: 'Security', available: true }
    ],
    owner: {
      name: 'Sunil Mehta',
      phone: '+91 9876543213',
      email: 'sunil.mehta@example.com'
    },
    rules: [
      'Couples allowed',
      'No pets allowed',
      'Maintenance charges extra',
      '1 month security deposit'
    ],
    featured: true,
    isVerified: false
  }
};

// LOCAL IMAGES FOR PROPERTY DETAILS
const PROPERTY_IMAGES = [
  '/images/a1.JPG', '/images/a2.JPG', '/images/a3.JPG', '/images/a4.JPG',
  '/images/r1.jpg', '/images/r2.jpg'
];

// HARDCODED REVIEWS
const HARDCODED_REVIEWS = {
  '1': [
    {
      _id: 'rev1',
      user: { name: 'Rahul Sharma' },
      rating: 5,
      comment: 'Excellent facility with great food and security. Highly recommended!',
      date: '2024-01-15'
    },
    {
      _id: 'rev2',
      user: { name: 'Priya Singh' },
      rating: 4,
      comment: 'Good PG, clean rooms, and helpful staff. WiFi could be better.',
      date: '2024-01-10'
    }
  ],
  '2': [
    {
      _id: 'rev3',
      user: { name: 'Anjali Mehta' },
      rating: 5,
      comment: 'Very safe and secure for girls. Food quality is excellent.',
      date: '2024-01-20'
    }
  ],
  '3': [
    {
      _id: 'rev4',
      user: { name: 'Vikram Patel' },
      rating: 4,
      comment: 'Good facilities and location. Gym is well maintained.',
      date: '2024-01-18'
    }
  ],
  '4': [
    {
      _id: 'rev5',
      user: { name: 'Neha Gupta' },
      rating: 3,
      comment: 'Nice studio but a bit expensive for the location.',
      date: '2024-01-12'
    }
  ]
};

const PropertyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, userType } = useContext(AuthContext);

  const [property, setProperty] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [currentBooking, setCurrentBooking] = useState(null);
  const [pendingAction, setPendingAction] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const isMongoObjectId = /^[0-9a-fA-F]{24}$/.test(String(id || ''));

    const load = async () => {
      try {
        setLoading(true);
        setCurrentImageIndex(0);

        // 1) Prefer property passed from listing page (works for ALL ids)
        const stateProperty = location.state?.propertyData || location.state?.property;
        if (stateProperty) {
          if (cancelled) return;
          // Process images from MongoDB if available
          let processedProperty = { ...stateProperty };
          if (processedProperty.images && Array.isArray(processedProperty.images) && processedProperty.images.length > 0) {
            // Process all images from MongoDB
            processedProperty.images = processedProperty.images
              .filter(img => img && (img.url || img.thumbnail))
              .map((img, idx) => {
                const imgUrl = img.url || img.thumbnail || '';
                const thumbUrl = img.thumbnail || img.url || '';
                return {
                  ...img,
                  url: imgUrl ? getImageUrl(imgUrl, idx) : getImageUrl('', idx),
                  thumbnail: thumbUrl ? getImageUrl(thumbUrl, idx) : getImageUrl('', idx)
                };
              });
          } else {
            // Fallback to bedroom images if no MongoDB images
            processedProperty.images = [{ url: getImageUrl('', 0), thumbnail: getImageUrl('', 0) }];
          }
          setProperty(processedProperty);
          setReviews([]);
          setLoading(false);
          return;
        }

        if (isMongoObjectId) {
          try {
            const res = await api.get(`/properties/${id}`);
            const p = res.data?.data || null;
            if (cancelled) return;
            if (p) {
              // Process images from MongoDB - use bedroom images from database
              if (p.images && Array.isArray(p.images) && p.images.length > 0) {
                p.images = p.images
                  .filter(img => img && (img.url || img.thumbnail))
                  .map((img, idx) => {
                    const imgUrl = img.url || img.thumbnail || '';
                    const thumbUrl = img.thumbnail || img.url || '';
                    return {
                      ...img,
                      url: imgUrl ? getImageUrl(imgUrl, idx) : getImageUrl('', idx),
                      thumbnail: thumbUrl ? getImageUrl(thumbUrl, idx) : getImageUrl('', idx)
                    };
                  });
              } else {
                // Fallback to bedroom images if no MongoDB images
                p.images = [{ url: getImageUrl('', 0), thumbnail: getImageUrl('', 0) }];
              }
              setProperty(p);
              setReviews([]);
              setLoading(false);
              return;
            } else {
              // Property not found in MongoDB, continue to fallback
              throw new Error('Property not found');
            }
          } catch (apiError) {
            // Log error but don't throw - continue to fallback
            if (apiError.response) {
              const status = apiError.response.status;
              const message = apiError.response.data?.message || 'Property not found';
              if (status === 404) {
                console.warn(`Property ${id} not found in MongoDB (404). Using fallback data.`);
              } else {
                console.error(`Property API error (${status}):`, message);
              }
            } else {
              console.error('Property API error:', apiError.message || 'Network error');
            }
            // Continue to fallback below
          }
        }

        // 3) Fallback to local hardcoded property IDs (e.g. "1", "2") if still used anywhere
        let propertyData = HARDCODED_PROPERTIES[id] || null;

        // If not in hardcoded map, synthesize a simple fallback property so page still works
        if (!propertyData) {
          const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Pune', 'Hyderabad'];
          const types = ['pg', 'apartment', 'hostel', 'studio', 'corporate_pg'];
          const accommodations = ['male', 'female', 'both'];

          const num = parseInt(String(id).replace(/\D/g, '') || '0', 10);
          const cityIndex = num % cities.length;
          const typeIndex = num % types.length;
          const accIndex = num % accommodations.length;

          propertyData = {
            _id: id,
            title: `${types[typeIndex].charAt(0).toUpperCase() + types[typeIndex].slice(1)} in ${cities[cityIndex]}`,
            propertyId: String(id),
            propertyType: types[typeIndex],
            description: `Beautiful ${types[typeIndex]} located in prime area of ${cities[cityIndex]}. All modern amenities available.`,
            priceRange: {
              min: 8000 + (num * 500),
              max: 12000 + (num * 500)
            },
            location: {
              city: cities[cityIndex],
              address: `Prime Location Area, ${cities[cityIndex]}`,
              state: 'State',
              pincode: '1100' + (num % 100)
            },
            accommodationFor: accommodations[accIndex],
            amenities: [
              { name: 'WiFi', available: true },
              { name: 'AC', available: true },
              { name: 'Food', available: true },
              { name: 'Laundry', available: true },
              { name: 'Security', available: true }
            ],
            owner: {
              name: 'Property Owner',
              phone: '+91 98765' + (10000 + (num % 100)),
              email: `owner${id}@example.com`
            },
            rules: ['No smoking', 'No pets', 'Maintain cleanliness', 'Visitors allowed till 10 PM'],
            featured: num % 2 === 0,
            isVerified: num % 3 === 0
          };
        }

        if (cancelled) return;
        setProperty(propertyData);
        setReviews(HARDCODED_REVIEWS[id] || []);
      } catch (e) {
        console.error('Error loading property detail:', e);
        if (e.response) {
          console.error('Response status:', e.response.status);
          console.error('Response data:', e.response.data);
        }
        if (!cancelled) {
          setProperty(null);
          setReviews([]);
          setLoading(false);
        }
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [id, location.state]);

  // GET CURRENT IMAGE - FROM MONGODB OR FALLBACK
  const getCurrentImage = () => {
    // Prioritize MongoDB images
    const imgs = Array.isArray(property?.images) ? property.images : [];
    if (imgs.length > 0) {
      // Use MongoDB images
      const validImages = imgs
        .filter(img => img && (img.url || img.thumbnail))
        .map((img) => img.url || img.thumbnail)
        .filter(Boolean);
      
      if (validImages.length > 0) {
        const imageIndex = currentImageIndex % validImages.length;
        return validImages[imageIndex];
      }
    }
    
    // Fallback to hardcoded images
    const list = PROPERTY_IMAGES;
    const imageIndex = list.length > 0 ? (currentImageIndex % list.length) : 0;
    return list[imageIndex] || '/images/p1.jpg';
  };

  // NEXT IMAGE - Show all MongoDB images
  const nextImage = () => {
    const imgs = Array.isArray(property?.images) ? property.images : [];
    const mongoImages = imgs.filter((img) => img && (img.url || img.thumbnail));
    const total = mongoImages.length > 0 ? mongoImages.length : PROPERTY_IMAGES.length;
    setCurrentImageIndex((prev) => (prev === total - 1 ? 0 : prev + 1));
  };

  // PREV IMAGE - Show all MongoDB images
  const prevImage = () => {
    const imgs = Array.isArray(property?.images) ? property.images : [];
    const mongoImages = imgs.filter((img) => img && (img.url || img.thumbnail));
    const total = mongoImages.length > 0 ? mongoImages.length : PROPERTY_IMAGES.length;
    setCurrentImageIndex((prev) => (prev === 0 ? total - 1 : prev - 1));
  };

  // IMAGE ERROR HANDLER
  const handleImageError = (e) => {
    // Prevent infinite loop
    if (e.target.src && e.target.src.includes('/images/b1.png')) {
      return;
    }
    // Try bedroom images as fallback
    const bedroomImages = ['/images/p1.jpg', '/images/p2.jpg', '/images/p3.jpg', '/images/a1.jpg'];
    const randomIndex = Math.floor(Math.random() * bedroomImages.length);
    e.target.src = bedroomImages[randomIndex];
  };

  // CONTACT OWNER
  const handleContactOwner = () => {
    if (!user || userType !== 'user') {
      setPendingAction('contact');
      setShowLoginModal(true);
      return;
    }

    if (property?.owner?.phone) {
      // Format phone number for tel: link
      const phoneNumber = property.owner.phone.replace(/[^0-9+]/g, '');
      window.location.href = `tel:${phoneNumber}`;
    } else {
      alert('Owner contact information is not available');
    }
  };

  // ENQUIRY
  const handleEnquiry = () => {
    if (!user || userType !== 'user') {
      setPendingAction('enquiry');
      setShowLoginModal(true);
      return;
    }

    navigate(`/contact-us`, {
      state: {
        propertyId: property._id,
        propertyTitle: property.title,
        propertyLocation: `${property.location.city}, ${property.location.state}`
      }
    });
  };

  // BOOK NOW - Navigate to booking page with property data
  const handleBookNow = () => {
    // Always navigate to booking page - it will handle login if needed
    const propertyId = property._id || property.id || property.propertyId;
    
    if (!propertyId) {
      console.error('Property ID not found:', property);
      alert('Property ID not found. Please try again.');
      return;
    }

    console.log('Navigating to booking page with property:', propertyId, property.title);
    
    // Navigate to booking page with property data for easy booking
    navigate(`/booking/${propertyId}`, {
      state: { 
        propertyData: property,
        property: property // Also pass as 'property' for compatibility
      }
    });
  };

  // Handle payment success - NO auto-download, show message only
  const handlePaymentSuccess = () => {
    setShowPaymentModal(false);
    alert('Payment successful. Your receipt is available in My Bookings.');
    navigate('/user/bookings');
  };

  // WHATSAPP
  const handleWhatsApp = () => {
    if (!user || userType !== 'user') {
      setPendingAction('whatsapp');
      setShowLoginModal(true);
      return;
    }

    if (property?.owner?.phone) {
      // Format phone number for WhatsApp (remove + and spaces)
      const phoneNumber = property.owner.phone.replace(/[^0-9]/g, '');
      const message = `Hello, I'm interested in your property: ${property.title}${property.propertyId ? ` (ID: ${property.propertyId})` : ''}. Please provide more details.`;
      const encodedMessage = encodeURIComponent(message);
      const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
      window.open(whatsappUrl, '_blank');
    } else {
      alert('Owner WhatsApp number is not available');
    }
  };

  // LOGIN SUCCESS
  const handleLoginSuccess = () => {
    setShowLoginModal(false);
    if (pendingAction) {
      if (pendingAction === 'contact') {
        handleContactOwner();
      } else if (pendingAction === 'enquiry') {
        handleEnquiry();
      } else if (pendingAction === 'book') {
        // Navigate to booking page after login
        handleBookNow();
      } else if (pendingAction === 'whatsapp') {
        handleWhatsApp();
      }
      setPendingAction(null);
    }
  };

  if (loading) {
    return (
      <div className="property-not-found">
        <h2>Loading property...</h2>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="property-not-found">
        <h2>Property not found</h2>
        <button onClick={() => navigate('/properties')}>← Back to Properties</button>
      </div>
    );
  }

  return (
    <div className="property-detail-page">
      {/* HEADER */}
      <div className="page-title">
        <div className="container">
          <h1>{property.title}</h1>
          <button
            className="back-button"
            onClick={() => navigate(-1)}
            style={{
              background: 'none',
              border: 'none',
              color: '#029036',
              cursor: 'pointer',
              fontSize: '14px',
              marginTop: '10px'
            }}
          >
            ← Back to Properties
          </button>
        </div>
      </div>

      <div className="container mt-4">
        <div className="row">
          {/* LEFT COLUMN - PROPERTY DETAILS */}
          <div className="col-lg-8">
            {/* IMAGE GALLERY - LOCAL IMAGES ONLY */}
            <div className="property-images" style={{ position: 'relative' }}>
              <img
                src={getCurrentImage()}
                alt={property.title}
                className="img-fluid"
                loading="lazy"
                onError={handleImageError}
                style={{
                  width: '100%',
                  height: '400px',
                  objectFit: 'cover',
                  borderRadius: '8px'
                }}
              />

              {/* IMAGE NAVIGATION BUTTONS */}
              <button
                onClick={prevImage}
                style={{
                  position: 'absolute',
                  left: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'rgba(0,0,0,0.5)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '50%',
                  width: '40px',
                  height: '40px',
                  fontSize: '20px',
                  cursor: 'pointer'
                }}
              >
                ‹
              </button>

              <button
                onClick={nextImage}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'rgba(0,0,0,0.5)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '50%',
                  width: '40px',
                  height: '40px',
                  fontSize: '20px',
                  cursor: 'pointer'
                }}
              >
                ›
              </button>

              {/* IMAGE COUNTER - Show count of MongoDB images */}
              <div style={{
                position: 'absolute',
                bottom: '10px',
                right: '10px',
                background: 'rgba(0,0,0,0.7)',
                color: 'white',
                padding: '5px 10px',
                borderRadius: '4px',
                fontSize: '12px'
              }}>
                {(() => {
                  const imgs = Array.isArray(property?.images) ? property.images : [];
                  const mongoImages = imgs.filter((img) => img && (img.url || img.thumbnail));
                  const total = mongoImages.length > 0 ? mongoImages.length : PROPERTY_IMAGES.length;
                  return `${currentImageIndex + 1} / ${total}`;
                })()}
              </div>
            </div>

            {/* DESCRIPTION */}
            <div className="property-description mt-4">
              <h3 style={{ color: '#333', borderBottom: '2px solid #029036', paddingBottom: '10px' }}>
                Description
              </h3>
              <p style={{ fontSize: '16px', lineHeight: '1.6', color: '#555' }}>
                {property.description}
              </p>
            </div>

            {/* AMENITIES */}
            <div className="property-amenities mt-4">
              <h3 style={{ color: '#333', borderBottom: '2px solid #029036', paddingBottom: '10px' }}>
                Amenities
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '10px', marginTop: '15px' }}>
                {Array.isArray(property.amenities) && property.amenities.length > 0 ? (
                  property.amenities.map((amenity, index) => (
                  <div key={index} style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '8px',
                    background: amenity.available ? '#e8f5e9' : '#f5f5f5',
                    borderRadius: '4px'
                  }}>
                    <span style={{
                      color: amenity.available ? '#029036' : '#999',
                      marginRight: '8px',
                      fontWeight: 'bold'
                    }}>
                      {amenity.available ? '✓' : '✗'}
                    </span>
                    <span style={{ color: amenity.available ? '#333' : '#999' }}>
                      {amenity.name}
                    </span>
                  </div>
                ))
                ) : (
                  <p style={{ color: '#666', fontStyle: 'italic' }}>No amenities listed.</p>
                )}
              </div>
            </div>

            {/* REVIEWS */}
            <div className="property-reviews mt-4">
              <h3 style={{ color: '#333', borderBottom: '2px solid #029036', paddingBottom: '10px' }}>
                Reviews ({Array.isArray(reviews) ? reviews.length : 0})
              </h3>
              {Array.isArray(reviews) && reviews.length > 0 ? (
                reviews.map((review) => (
                  <div key={review._id} style={{
                    border: '1px solid #eee',
                    borderRadius: '8px',
                    padding: '15px',
                    marginBottom: '15px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <h5 style={{ margin: 0, color: '#333' }}>{review.user?.name}</h5>
                      <span style={{ fontSize: '12px', color: '#666' }}>{review.date}</span>
                    </div>
                    <div style={{ marginBottom: '10px' }}>
                      {Array.from({ length: 5 }, (_, i) => (
                        <span
                          key={i}
                          style={{
                            color: i < review.rating ? '#ffc107' : '#ddd',
                            marginRight: '2px'
                          }}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                    <p style={{ margin: 0, color: '#555' }}>{review.comment}</p>
                  </div>
                ))
              ) : (
                <p style={{ color: '#666', fontStyle: 'italic' }}>No reviews yet. Be the first to review!</p>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN - SIDEBAR */}
          <div className="col-lg-4">
            <div className="property-sidebar">
              {/* PROPERTY INFO */}
              <div className="property-info" style={{
                border: '1px solid #ddd',
                borderRadius: '8px',
                padding: '20px',
                marginBottom: '20px'
              }}>
                <h4 style={{ color: '#333', borderBottom: '2px solid #029036', paddingBottom: '10px', marginBottom: '15px' }}>
                  Property Information
                </h4>
                <div style={{ marginBottom: '10px' }}>
                  <strong style={{ color: '#666' }}>Type:</strong>{' '}
                  <span style={{ color: '#333', fontWeight: 'bold' }}>
                    {property.propertyType.toUpperCase()}
                  </span>
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <strong style={{ color: '#666' }}>Location:</strong>{' '}
                  <span style={{ color: '#333' }}>{property.location?.address}</span>
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <strong style={{ color: '#666' }}>City:</strong>{' '}
                  <span style={{ color: '#333' }}>{property.location?.city}</span>
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <strong style={{ color: '#666' }}>Price:</strong>{' '}
                  <span style={{ color: '#029036', fontWeight: 'bold', fontSize: '18px' }}>
                    ₹{property.priceRange?.min?.toLocaleString('en-IN')} - ₹{property.priceRange?.max?.toLocaleString('en-IN')}
                  </span>
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <strong style={{ color: '#666' }}>Accommodation For:</strong>{' '}
                  <span style={{
                    color: property.accommodationFor === 'male' ? '#007bff' :
                      property.accommodationFor === 'female' ? '#e83e8c' : '#333',
                    fontWeight: 'bold'
                  }}>
                    {property.accommodationFor.toUpperCase()}
                  </span>
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <strong style={{ color: '#666' }}>Property ID:</strong>{' '}
                  <span style={{ color: '#333' }}>{property.propertyId}</span>
                </div>
              </div>

              {/* OWNER INFO */}
              <div className="owner-info">
                <h4 className="section-title">Owner Information</h4>

                {property.owner && (property.owner.name || property.owner.phone || property.owner.email) ? (
                  <>
                    {property.owner.name && (
                      <div className="owner-row">
                        <span className="label">Name:</span>
                        <span className="value">{property.owner.name}</span>
                      </div>
                    )}
                    {property.owner.phone && (
                      <div className="owner-row">
                        <span className="label">Phone:</span>
                        <span className="value">{property.owner.phone}</span>
                      </div>
                    )}
                    {property.owner.email && (
                      <div className="owner-row">
                        <span className="label">Email:</span>
                        <span className="value">{property.owner.email}</span>
                      </div>
                    )}
                  </>
                ) : (
                  <p style={{ marginBottom: '10px', color: '#6b7280', fontSize: '0.95rem' }}>
                    Owner contact details are not shared for this property. You can still send an enquiry using the buttons below.
                  </p>
                )}

                {/* ACTION BUTTONS */}
                <div className="property-action-buttons">
                  <button onClick={handleBookNow} className="action-btn primary-btn">
                    📅 Book Now
                  </button>
                  <button onClick={handleContactOwner} className="action-btn info-btn">
                    📞 Contact Owner
                  </button>
                  <button onClick={handleWhatsApp} className="action-btn success-btn">
                    💬 WhatsApp
                  </button>
                  <button onClick={handleEnquiry} className="action-btn warning-btn">
                    ✉️ Enquiry Now
                  </button>
                </div>
              </div>

              {/* HOUSE RULES */}
              <div className="rules-section" style={{
                border: '1px solid #ddd',
                borderRadius: '8px',
                padding: '20px'
              }}>
                <h4 style={{ color: '#333', borderBottom: '2px solid #029036', paddingBottom: '10px', marginBottom: '15px' }}>
                  House Rules
                </h4>
                {Array.isArray(property.rules) && property.rules.length > 0 ? (
                  <ul style={{ paddingLeft: '20px', margin: 0 }}>
                    {property.rules.map((rule, index) => (
                      <li key={index} style={{ marginBottom: '8px', color: '#555' }}>• {rule}</li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ color: '#666', fontStyle: 'italic' }}>No house rules specified.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* LOGIN MODAL */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => {
          setShowLoginModal(false);
          setPendingAction(null);
        }}
        onLoginSuccess={handleLoginSuccess}
        message={
          pendingAction === 'contact' ? 'Please login to contact owner' :
            pendingAction === 'enquiry' ? 'Please login to send enquiry' :
              pendingAction === 'book' ? 'Please login to book this property' :
                pendingAction === 'whatsapp' ? 'Please login to message on WhatsApp' :
                  'Please login to continue'
        }
      />

      {/* PAYMENT MODAL */}
      {currentBooking && (
        <PaymentModal
          isOpen={showPaymentModal}
          onClose={() => {
            setShowPaymentModal(false);
            setCurrentBooking(null);
          }}
          bookingData={currentBooking}
          property={property}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  );
};

export default PropertyDetail;