
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import PropertyCard from '../../components/PropertyCard/PropertyCard';
import Loading from '../../components/Loading/Loading';
import api from '../../utils/api';
import { getImageUrl } from '../../utils/imageUtils';
import './Properties.css';

const Properties = () => {
  const location = useLocation();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalProperties, setTotalProperties] = useState(0);
  const [allProperties, setAllProperties] = useState([]);

  const [filters, setFilters] = useState({
    property_type: '',
    location: '',
    city: '',
    accommodation_for: '',
    min_price: '',
    max_price: '',
    search: ''
  });

  const [activeFilters, setActiveFilters] = useState({
    property_type: false,
    location: false,
    accommodation_for: false
  });

  const hardcodedProperties = useMemo(() => [
      {
        _id: '1',
        title: 'Corporate PG for Professionals',
        propertyId: '7891695',
        propertyType: 'corporate_pg',
        location: {
          city: 'Pune',
          address: 'Tech Park Road, Sector 62, Noida',
          state: 'Maharashtra'
        },
        accommodationFor: 'both',
        price: 12000,
        priceRange: { min: '12000.00' },
        featured: true,
        amenities: ['WiFi', 'AC', 'Food']
      },

      
      {
        _id: '2',
        title: 'Luxury PG for Girls',
        propertyId: '2278639',
        propertyType: 'pg',
        location: {
          city: 'mumbai',
          address: '123, Safdarjung Enclave, South Delhi',
          state: 'Maharashtra'
        },
        accommodationFor: 'female',
        price: 8500,
        priceRange: { min: '8500.00' },
        featured: true,
        amenities: ['WiFi', 'Food', 'Laundry']
      },
      {
        _id: '3',
        title: 'Premium Boys PG',
        propertyId: '2815307',
        propertyType: 'pg',
        location: {
          city: 'Bangalore',
          address: 'Koramangala, Near Forum Mall',
          state: 'Karnataka'
        },
        accommodationFor: 'male',
        price: 9000,
        priceRange: { min: '9000.00' },
        featured: true,
        amenities: ['WiFi', 'AC', 'Gym']
      },
      {
        _id: '4',
        title: 'Studio Apartment',
        propertyId: '4512367',
        propertyType: 'studio',
        location: {
          city: 'Mumbai',
          address: 'Andheri West, Near Metro Station',
          state: 'Maharashtra'
        },
        accommodationFor: 'both',
        price: 15000,
        priceRange: { min: '15000.00' },
        featured: true,
        amenities: ['WiFi', 'AC', 'Kitchen']
      },
      {
        _id: '5',
        title: 'Modern Boys Hostel',
        propertyId: '7845124',
        propertyType: 'hostel',
        location: {
          city: 'Pune',
          address: 'Near FC Road, Shivajinagar',
          state: 'Maharashtra'
        },
        accommodationFor: 'male',
        price: 5000,
        priceRange: { min: '5000.00' },
        featured: true,
        amenities: ['WiFi', 'Food', 'Study Room']
      },
      {
        _id: '6',
        title: 'Girls Comfort PG',
        propertyId: '9632588',
        propertyType: 'pg',
        location: {
          city: 'Hyderabad',
          address: 'Hitech City, Madhapur',
          state: 'Telangana'
        },
        accommodationFor: 'female',
        price: 9500,
        priceRange: { min: '9500.00' },
        featured: false,
        amenities: ['WiFi', 'AC', 'Security']
      },
      {
        _id: '7',
        title: 'Executive Corporate PG',
        propertyId: '1478524',
        propertyType: 'corporate_pg',
        location: {
          city: 'Nagpur',
          address: 'DLF Cyber City, Sector 25',
          state: 'Maharashtra'
        },
        accommodationFor: 'both',
        price: 18000,
        priceRange: { min: '18000.00' },
        featured: true,
        amenities: ['WiFi', 'AC', 'Housekeeping']
      },
      {
        _id: '8',
        title: 'Premium Studio Room',
        propertyId: '3698522',
        propertyType: 'studio',
        location: {
          city: 'Nashik',
          address: 'T Nagar, Near Pondy Bazaar',
          state: 'Maharashtra'
        },
        accommodationFor: 'both',
        price: 14000,
        priceRange: { min: '14000.00' },
        featured: false,
        amenities: ['WiFi', 'AC', 'Parking']
      },
      // ADD MORE PROPERTIES FOR TESTING
      {
        _id: '9',
        title: 'Luxury Apartment in Goa',
        propertyId: '8521479',
        propertyType: 'apartment',
        location: {
          city: 'Nanded',
          address: 'Calangute Beach Road',
          state: 'Maharashtra'
        },
        accommodationFor: 'both',
        price: 20000,
        priceRange: { min: '20000.00' },
        featured: true,
        amenities: ['WiFi', 'AC', 'Swimming Pool']
      },
      {
        _id: '10',
        title: 'Economy Boys PG',
        propertyId: '7412589',
        propertyType: 'pg',
        location: {
          city: 'Jaipur',
          address: 'Malviya Nagar',
          state: 'Rajasthan'
        },
        accommodationFor: 'male',
        price: 4000,
        priceRange: { min: '4000.00' },
        featured: false,
        amenities: ['WiFi', 'Food']
      },
      {
        _id: '11',
        title: 'Premium Girls Hostel',
        propertyId: '9638521',
        propertyType: 'hostel',
        location: {
          city: 'Satara',
          address: 'Navrangpura',
          state: 'Maharashtra'
        },
        accommodationFor: 'female',
        price: 6000,
        priceRange: { min: '6000.00' },
        featured: true,
        amenities: ['WiFi', 'Food', 'Security']
      },
      {
        _id: '12',
        title: 'Business Corporate PG',
        propertyId: '1597532',
        propertyType: 'corporate_pg',
        location: {
          city: 'Kolkata',
          address: 'Salt Lake City',
          state: 'West Bengal'
        },
        accommodationFor: 'both',
        price: 12000,
        priceRange: { min: '12000.00' },
        featured: false,
        amenities: ['WiFi', 'AC', 'Conference Room']
      }
    ], []);

  const normalize = (value) => (value ?? '').toString().toLowerCase().trim();
  const mapPropertyType = (value) => {
    if (!value) return '';
    return value === 'all' ? '' : value;
  };

  const filterProperties = useCallback((currentFilters, sourceList) => {
    const baseList = Array.isArray(sourceList) && sourceList.length > 0
      ? sourceList
      : hardcodedProperties;

    const normalizedFilters = {
      property_type: mapPropertyType(currentFilters.property_type),
      accommodation_for: normalize(currentFilters.accommodation_for),
      location: normalize(currentFilters.location || currentFilters.city),
      city: normalize(currentFilters.city),
      search: normalize(currentFilters.search),
      minPrice: currentFilters.min_price ? Number(currentFilters.min_price) : 0,
      maxPrice: currentFilters.max_price ? Number(currentFilters.max_price) : Infinity
    };

    return baseList.filter((property) => {
      const propertyType = normalize(property.propertyType);
      const accommodationFor = normalize(property.accommodationFor);
      const city = normalize(property.location?.city);
      const address = normalize(property.location?.address);
      const title = normalize(property.title);
      const propertyId = normalize(property.propertyId);
      const price = Number(property.price ?? property.priceRange?.min ?? 0);

      if (normalizedFilters.property_type && propertyType !== normalizedFilters.property_type) return false;
      if (normalizedFilters.accommodation_for && accommodationFor !== normalizedFilters.accommodation_for) return false;
      if (normalizedFilters.location && !(city.includes(normalizedFilters.location) || address.includes(normalizedFilters.location))) return false;
      if (normalizedFilters.city && !city.includes(normalizedFilters.city)) return false;
      if (price < normalizedFilters.minPrice || price > normalizedFilters.maxPrice) return false;
      if (normalizedFilters.search &&
        !(title.includes(normalizedFilters.search) ||
          city.includes(normalizedFilters.search) ||
          propertyType.includes(normalizedFilters.search) ||
          propertyId.includes(normalizedFilters.search))
      ) return false;

      return true;
    });
  }, [hardcodedProperties]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if ([...params].length === 0) return;

    setFilters((prev) => {
      const nextFilters = {
        ...prev,
        property_type: mapPropertyType(params.get('property_type')) || prev.property_type,
        location: params.get('location') || params.get('address') || prev.location,
        city: params.get('city') || prev.city,
        search: params.get('search') || params.get('q') || prev.search
      };

      return JSON.stringify(prev) === JSON.stringify(nextFilters) ? prev : nextFilters;
    });
  }, [location.search]);

  // Fetch real properties from API once, then filter on client side (keeps existing UI/design)
  useEffect(() => {
    let cancelled = false;

    const fetchAll = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        params.append('limit', '100');
        params.append('isActive', 'true');

        const res = await api.get(`/properties?${params.toString()}`);
        const list = Array.isArray(res.data?.data) ? res.data.data : [];

        const processed = list.map((property, index) => {
          let processedImages = [];
          // Prioritize MongoDB images (bedroom images from database)
          if (property.images && Array.isArray(property.images) && property.images.length > 0) {
            processedImages = property.images
              .filter(img => img && (img.url || img.thumbnail))
              .map(img => {
                const imgUrl = img.url || img.thumbnail || '';
                const thumbUrl = img.thumbnail || img.url || '';
                return {
                  ...img,
                  url: imgUrl ? getImageUrl(imgUrl, index) : getImageUrl('', index),
                  thumbnail: thumbUrl ? getImageUrl(thumbUrl, index) : getImageUrl('', index)
                };
              });
          }
          // Fallback to bedroom image if no MongoDB images found
          if (processedImages.length === 0) {
            processedImages = [{ 
              url: getImageUrl('', index), 
              thumbnail: getImageUrl('', index),
              alt: property.title || 'Property image'
            }];
          }
          return { ...property, images: processedImages };
        });

        if (cancelled) return;
        setAllProperties(processed);

        // Apply current filters to freshly loaded list
        const filtered = filterProperties(filters, processed);
        setProperties(filtered);
        setTotalProperties(filtered.length);
      } catch (error) {
        console.error('Error loading properties for listing page', error);
        if (cancelled) return;

        // Fallback to hardcoded demo list on error
        const filtered = filterProperties(filters, hardcodedProperties);
        setAllProperties([]);
        setProperties(filtered);
        setTotalProperties(filtered.length);
      } finally {
        if (cancelled) return;
        setLoading(false);
      }
    };

    fetchAll();

    return () => {
      cancelled = true;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const baseList = Array.isArray(allProperties) && allProperties.length > 0
      ? allProperties
      : hardcodedProperties;
    const filtered = filterProperties(filters, baseList);
    setProperties(filtered);
    setTotalProperties(filtered.length);
  }, [filters, filterProperties, allProperties, hardcodedProperties]);

  useEffect(() => {
    setActiveFilters({
      property_type: !!mapPropertyType(filters.property_type),
      location: !!filters.location || !!filters.city,
      accommodation_for: !!filters.accommodation_for
    });
  }, [filters]);

  // FILTER FUNCTIONS - NO API CALLS
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({
      ...filters,
      [name]: value
    });
  };

  const handleSearchChange = (e) => {
    setFilters({
      ...filters,
      search: e.target.value
    });
  };

  const clearFilter = (filterName) => {
    setFilters((prev) => ({
      ...prev,
      [filterName]: ''
    }));
  };

  const handleApplyFilters = () => {
    const baseList = Array.isArray(allProperties) && allProperties.length > 0
      ? allProperties
      : hardcodedProperties;
    const filtered = filterProperties(filters, baseList);
    setProperties(filtered);
    setTotalProperties(filtered.length);
  };

  const handleResetFilters = () => {
    const resetState = {
      property_type: '',
      location: '',
      city: '',
      accommodation_for: '',
      min_price: '',
      max_price: '',
      search: ''
    };
    setFilters(resetState);
  };


  return (
    <div className="properties-page">
      {/* Header Section */}
      <div className="page-title">
        <div className="container">
          <h1>Home / All Properties / Listing All Properties</h1>
        </div>
      </div>

      <div className="container properties-container">
        {/* Main Header with Results Count */}
        <div className="properties-main-header">
          <h2>Result {totalProperties} | All Properties</h2>
          <div className="search-box">
            <input
              type="text"
              placeholder="Search properties..."
              value={filters.search}
              onChange={handleSearchChange}
              className="search-input"
            />
            <button onClick={handleApplyFilters} className="search-btn">
              <i className="fas fa-search"></i>
            </button>
          </div>
        </div>

        {/* Active Filters Display */}
        <div className="active-filters">
          <div className="filter-tags">
            {activeFilters.property_type && (
              <span className="filter-tag">
                {filters.property_type}
                <button onClick={() => clearFilter('property_type')}>×</button>
              </span>
            )}
            {activeFilters.location && (
              <span className="filter-tag">
                {filters.location}
                <button onClick={() => clearFilter('location')}>×</button>
              </span>
            )}
            {activeFilters.accommodation_for && (
              <span className="filter-tag">
                {filters.accommodation_for}
                <button onClick={() => clearFilter('accommodation_for')}>×</button>
              </span>
            )}
            {(activeFilters.property_type || activeFilters.location || activeFilters.accommodation_for) && (
              <button onClick={handleResetFilters} className="clear-all-btn">
                Clear All
              </button>
            )}
          </div>
          <div className="filters-toggle">
            <span className="filter-label">Filter:</span>
            <button
              className={`filter-toggle-btn ${activeFilters.property_type ? 'active' : ''}`}
              onClick={() => setActiveFilters(prev => ({ ...prev, property_type: !prev.property_type }))}
            >
              Property Type
            </button>
            <button
              className={`filter-toggle-btn ${activeFilters.location ? 'active' : ''}`}
              onClick={() => setActiveFilters(prev => ({ ...prev, location: !prev.location }))}
            >
              Location
            </button>
            <button
              className={`filter-toggle-btn ${activeFilters.accommodation_for ? 'active' : ''}`}
              onClick={() => setActiveFilters(prev => ({ ...prev, accommodation_for: !prev.accommodation_for }))}
            >
              Accommodation
            </button>
          </div>
        </div>

        <div className="properties-content">
          {/* Filters Sidebar */}
          <div className="filters-sidebar">
            <div className="filters-section">
              <h3>Filters</h3>
              <button onClick={handleResetFilters} className="reset-filters-btn">
                Reset All
              </button>
            </div>

            {/* Property Type Filter */}
            <div className="filter-group">
              <h4>Property Type</h4>
              <div className="filter-options">
                <label className="filter-option">
                  <input
                    type="radio"
                    name="property_type"
                    value=""
                    checked={filters.property_type === ''}
                    onChange={handleFilterChange}
                  />
                  <span className="filter-checkbox"></span>
                  <span>All Properties</span>
                </label>
                <label className="filter-option">
                  <input
                    type="radio"
                    name="property_type"
                    value="pg"
                    checked={filters.property_type === 'pg'}
                    onChange={handleFilterChange}
                  />
                  <span className="filter-checkbox"></span>
                  <span>PG</span>
                </label>
                <label className="filter-option">
                  <input
                    type="radio"
                    name="property_type"
                    value="hostel"
                    checked={filters.property_type === 'hostel'}
                    onChange={handleFilterChange}
                  />
                  <span className="filter-checkbox"></span>
                  <span>Hostel</span>
                </label>
                <label className="filter-option">
                  <input
                    type="radio"
                    name="property_type"
                    value="corporate_pg"
                    checked={filters.property_type === 'corporate_pg'}
                    onChange={handleFilterChange}
                  />
                  <span className="filter-checkbox"></span>
                  <span>Corporate PG</span>
                </label>
                <label className="filter-option">
                  <input
                    type="radio"
                    name="property_type"
                    value="apartment"
                    checked={filters.property_type === 'apartment'}
                    onChange={handleFilterChange}
                  />
                  <span className="filter-checkbox"></span>
                  <span>Apartment</span>
                </label>
              </div>
            </div>

            {/* Location Filter */}
            <div className="filter-group">
              <h4>Location</h4>
              <input
                type="text"
                name="location"
                value={filters.location}
                onChange={handleFilterChange}
                placeholder="Enter location"
                className="location-input"
              />
            </div>

            {/* Accommodation For Filter */}
            <div className="filter-group">
              <h4>Accommodation For</h4>
              <div className="filter-options">
                <label className="filter-option">
                  <input
                    type="radio"
                    name="accommodation_for"
                    value=""
                    checked={filters.accommodation_for === ''}
                    onChange={handleFilterChange}
                  />
                  <span className="filter-checkbox"></span>
                  <span>All</span>
                </label>
                <label className="filter-option">
                  <input
                    type="radio"
                    name="accommodation_for"
                    value="male"
                    checked={filters.accommodation_for === 'male'}
                    onChange={handleFilterChange}
                  />
                  <span className="filter-checkbox"></span>
                  <span>Male</span>
                </label>
                <label className="filter-option">
                  <input
                    type="radio"
                    name="accommodation_for"
                    value="female"
                    checked={filters.accommodation_for === 'female'}
                    onChange={handleFilterChange}
                  />
                  <span className="filter-checkbox"></span>
                  <span>Female</span>
                </label>
                <label className="filter-option">
                  <input
                    type="radio"
                    name="accommodation_for"
                    value="both"
                    checked={filters.accommodation_for === 'both'}
                    onChange={handleFilterChange}
                  />
                  <span className="filter-checkbox"></span>
                  <span>Both</span>
                </label>
              </div>
            </div>

            {/* Price Range Filter */}
            <div className="filter-group">
              <h4>Price Range (₹/month)</h4>
              <div className="price-inputs">
                <input
                  type="number"
                  name="min_price"
                  value={filters.min_price}
                  onChange={handleFilterChange}
                  placeholder="Min"
                  className="price-input"
                />
                <span className="price-separator">-</span>
                <input
                  type="number"
                  name="max_price"
                  value={filters.max_price}
                  onChange={handleFilterChange}
                  placeholder="Max"
                  className="price-input"
                />
              </div>
            </div>

            <button onClick={handleApplyFilters} className="apply-filters-btn">
              Apply Filters
            </button>
          </div>

          {/* Properties Grid */}
          <div className="properties-grid">
            {loading ? (
              <div className="loading-container">
                <Loading />
                <p>Loading properties...</p>
              </div>
            ) : properties.length === 0 ? (
              <div className="no-properties">
                <h3>No properties found</h3>
                <p>Try adjusting your filters</p>
              </div>
            ) : (
              <>
                <div className="properties-header-info">
                  <p>Showing {properties.length} of {totalProperties} properties</p>
                </div>

                <div className="properties-cards">
                  {properties.map((property, index) => (
                    <div key={property._id || index} className="property-card-wrapper">
                      <PropertyCard
                        property={property}
                        index={index} // Pass index for image selection
                      />
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Properties;

