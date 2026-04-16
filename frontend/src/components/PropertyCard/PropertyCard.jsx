import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../utils/api';
import { getImageUrl } from '../../utils/imageUtils';
import LoginModal from '../LoginModal/LoginModal';
import './PropertyCard.css';

const PropertyCard = ({ property, onFavoriteToggle, index = 0 }) => {
  const { user, isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [loading, setLoading] = useState(false);

  // Extract property data
  const {
    id,
    _id,
    propertyId,
    title = 'Untitled Property',
    propertyType = 'pg',
    accommodationFor = 'both',
    price = 0,
    minPrice = 0,
    priceRange = {},
    location = {},
    featured = false
  } = property || {};

  // Use MongoDB _id for routing/favorites when available, otherwise fallback id
  const propertyIdentifier = String(_id || id || propertyId || '');

  // Display property ID - Exactly like Home.jsx
  const displayPropertyId = propertyId || (propertyIdentifier ? `#${propertyIdentifier.slice(0, 7)}` : '');

  // Get location
  const city = location?.city || 'Location not specified';
  const address = location?.address || '';
  const state = location?.state || '';

  // Get price - Exactly like Home.jsx
  const displayPriceValue = price || minPrice || priceRange?.min || 0;

  const getCardImage = () => {
    // Prioritize MongoDB images (bedroom images from database)
    const imgs = Array.isArray(property?.images) ? property.images : [];
    
    // Find first valid image from MongoDB
    const firstMongoImage = imgs.find((img) => {
      if (!img) return false;
      const url = img.url || img.thumbnail || '';
      return url && url.trim() !== '';
    });
    
    if (firstMongoImage) {
      const path = firstMongoImage.url || firstMongoImage.thumbnail || '';
      if (path) {
        return getImageUrl(path, index);
      }
    }
    
    // Fallback to bedroom image if no MongoDB image found
    return getImageUrl('', index);
  };

  // Simple image error handler
  const handleImageError = (e) => {
    // Fallback to first image
    e.target.src = '/images/b1.png';
  };

  const isMongoObjectId = /^[0-9a-fA-F]{24}$/.test(propertyIdentifier);

  // Format price - Exactly like Home.jsx
  const formatPrice = (amount) => {
    if (!amount || isNaN(amount) || amount === 0) return 'Contact for price';
    return `₹ ${parseFloat(amount).toLocaleString('en-IN')}`;
  };

  // Format property type
  const formatPropertyType = (type) => {
    const types = {
      'pg': 'PG',
      'corporate_pg': 'CORPORATE PG',
      'apartment': 'Apartment',
      'hostel': 'Hostel',
      'studio': 'Studio',
      'flat': 'Flat'
    };
    return types[type] || type?.toUpperCase() || 'PROPERTY';
  };

  // Format accommodation
  const formatAccommodationFor = (type) => {
    if (type === 'male') return 'MALE';
    if (type === 'female') return 'FEMALE';
    return 'BOTH';
  };

  // Toggle favorite
  const handleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      setPendingAction('favorite');
      setShowLoginModal(true);
      return;
    }

    setLoading(true);
    try {
      const isFavorite = user?.favoriteProperties?.includes(propertyIdentifier);
      if (isFavorite) {
        await api.delete(`/users/favorite/${propertyIdentifier}`);
      } else {
        await api.post(`/users/favorite/${propertyIdentifier}`);
      }
      onFavoriteToggle && onFavoriteToggle();
    } catch (error) {
      console.error('Error toggling favorite:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle enquiry
  const handleEnquiry = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      setPendingAction('enquiry');
      setShowLoginModal(true);
      return;
    }

    navigate(`/contact-us`, {
      state: {
        propertyId: propertyIdentifier,
        propertyTitle: title,
        propertyLocation: `${city}, ${state}`
      }
    });
  };

  // Get formatted address
  const getFormattedAddress = () => {
    const parts = [];
    if (address) parts.push(address);
    if (city) parts.push(city);
    if (state) parts.push(state);

    return parts.join(', ') || 'Location not specified';
  };

  const isFavorite = isMongoObjectId ? user?.favoriteProperties?.includes(propertyIdentifier) : false;

  return (
    <div className="property-card-new">
      {/* PROPERTY IMAGE */}
      <Link
        to={propertyIdentifier ? `/property/${propertyIdentifier}` : '/properties'}
        state={{ propertyData: property }}
        className="property-image-link"
      >
        <div className="property-image-wrapper">
          <img
            src={getCardImage()}
            alt={title || 'Property Image'}
            className="property-main-image"
            loading="lazy"
            onError={handleImageError}
          />

          {/* FEATURED BADGE */}
          {featured && (
            <div className="new-arrival-badge">
              FEATURED
            </div>
          )}

          {/* FAVORITE BUTTON */}
          <button
            className="favorite-button-new"
            onClick={handleFavorite}
            disabled={loading}
            title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <i className={`fas fa-heart ${isFavorite ? 'favorite-active' : ''}`}></i>
          </button>
        </div>
      </Link>

      {/* PROPERTY CONTENT */}
      <div className="property-card-content">
        {/* PROPERTY TYPE BADGE */}
        <div className="property-type-badge-new">
          {formatPropertyType(propertyType)}
        </div>

        {/* TITLE AND ID */}
        <h3 className="property-title-new">{title}</h3>
        <div className="property-id-new">{displayPropertyId}</div>

        {/* LOCATION */}
        <div className="property-location-new">
          <span className="location-icon">□</span>
          <span className="location-text">
            {getFormattedAddress()}
          </span>
        </div>

        {/* DETAILS GRID */}
        <div className="property-details-grid-new">
          <div className="detail-item">
            <div className="detail-label">ACCOMMODATION FOR:</div>
            <div className="detail-value accommodation-type">
              {formatAccommodationFor(accommodationFor)}
            </div>
          </div>

          <div className="detail-item">
            <div className="detail-label">PRICE START FROM:</div>
            <div className="detail-value price-amount">
              {formatPrice(displayPriceValue)}
            </div>
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div className="property-actions-new">
          <button
            className="btn-view-details"
            onClick={() => {
              if (!propertyIdentifier) return;
              // Pass property data to PropertyDetail page
              navigate(`/property/${propertyIdentifier}`, {
                state: { propertyData: property }
              });
            }}
          >
            VIEW DETAILS
          </button>
          <button
            className="btn-enquiry-now"
            onClick={handleEnquiry}
            disabled={loading}
          >
            ENQUIRY NOW
          </button>
        </div>
      </div>

      {/* LOGIN MODAL */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => {
          setShowLoginModal(false);
          setPendingAction(null);
        }}
        onLoginSuccess={() => {
          if (pendingAction === 'favorite') {
            const fakeEvent = { preventDefault: () => { }, stopPropagation: () => { } };
            handleFavorite(fakeEvent);
          } else if (pendingAction === 'enquiry') {
            navigate(`/contact-us`, {
              state: {
                propertyId: propertyIdentifier,
                propertyTitle: title
              }
            });
          }
        }}
        message={
          pendingAction === 'favorite'
            ? 'Please login to add to favorites'
            : 'Please login to send enquiry'
        }
      />
    </div>
  );
};

export default PropertyCard;