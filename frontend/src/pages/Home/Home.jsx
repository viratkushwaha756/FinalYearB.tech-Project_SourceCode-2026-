import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import { getBedroomImage, getImageUrl as getFullImageUrl } from '../../utils/imageUtils';
import api from '../../utils/api';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [properties, setProperties] = useState([]);
  const lastLoadIdRef = useRef(0);
  const [searchForm, setSearchForm] = useState({
    property_type: 'all',
    location: '',
    city: ''
  });

  // Short-stay (one-day / hourly) dialog state for calendar-style check
  const [shortStayDialog, setShortStayDialog] = useState({
    isOpen: false,
    property: null,
    propertyType: 'pg',
    location: '',
    from: '',
    to: '',
    checking: false,
    pricing: null,
    availability: null,
    availabilityChart: null,
    chartLoading: false
  });

  // Admin-controlled: property types and locations for Short Stay dropdowns
  const [propertyTypesList, setPropertyTypesList] = useState([]);
  const [locationsCities, setLocationsCities] = useState([]);

  useEffect(() => {
    loadProperties();
    // Re-sync list when user returns to Home without full refresh
    const onFocus = () => loadProperties();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') loadProperties();
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Re-fetch when navigating back to Home route
    if (location?.pathname === '/') loadProperties();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location?.pathname]);

  const loadProperties = async () => {
    const loadId = ++lastLoadIdRef.current;
    try {
      const res = await api.get('/properties?limit=50');
      const list = res.data?.data || [];
      const processedProperties = (Array.isArray(list) ? list : []).map((property, index) => {
        let processedImages = [];
        if (property.images && property.images.length > 0) {
          processedImages = property.images
            .filter(img => img && (img.url || img.thumbnail))
            .map(img => ({
              ...img,
              url: getFullImageUrl(img.url || img.thumbnail, index),
              thumbnail: getFullImageUrl(img.thumbnail || img.url, index)
            }));
        }
        if (processedImages.length === 0) {
          processedImages = [{ url: getBedroomImage(index), thumbnail: getBedroomImage(index) }];
        }
        return { ...property, images: processedImages };
      });
      if (loadId !== lastLoadIdRef.current) return;
      setProperties(processedProperties);
    } catch (e) {
      console.error('Error loading properties for home', e);
      if (loadId !== lastLoadIdRef.current) return;
      setProperties([]);
    }
  };

  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        const [typesRes, locRes] = await Promise.all([
          api.get('/settings/property-types'),
          api.get('/settings/locations')
        ]);
        if (typesRes.data?.success && Array.isArray(typesRes.data.data)) {
          setPropertyTypesList(typesRes.data.data);
        }
        if (locRes.data?.success && locRes.data?.data?.cities) {
          setLocationsCities(locRes.data.data.cities);
        }
      } catch (e) {
        console.error('Error fetching property types/locations', e);
      }
    };
    fetchCatalog();
  }, []);




  // Custom Arrow Components - ADD THESE
  const PrevArrow = (props) => {
    const { className, style, onClick } = props;
    return (
      <div
        className={className}
        style={{ ...style, display: 'block', left: '45px', zIndex: 1 }}
        onClick={onClick}
      />
    );
  };

  const NextArrow = (props) => {
    const { className, style, onClick } = props;
    return (
      <div
        className={className}
        style={{ ...style, display: 'block', right: '45px', zIndex: 1 }}
        onClick={onClick}
      />
    );
  };




  // Update sliderSettings - ADD NEXT/PREV ARROWS
  const sliderSettings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    arrows: true,
    nextArrow: <NextArrow />,
    prevArrow: <PrevArrow />
  };



  const getImageUrl = (imagePath, fallbackIndex = 0) => {
    if (!imagePath) return getBedroomImage(fallbackIndex);
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) return imagePath;
    if (imagePath.startsWith('/uploads')) return imagePath;
    if (imagePath.startsWith('/images')) return imagePath;
    return `/uploads/${imagePath}`;
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchForm.property_type !== 'all') params.append('property_type', searchForm.property_type);
    if (searchForm.location) params.append('location', searchForm.location);
    if (searchForm.city) params.append('city', searchForm.city);
    navigate(`/properties?${params.toString()}`);
  };

  // === Short-stay calendar handlers for home page ===
  const openShortStayDialog = (property) => {
    const pt = property?.propertyType || 'pg';
    const loc = property?.location?.city || property?.location?.address || '';
    setShortStayDialog({
      isOpen: true,
      property,
      propertyType: pt === 'pg' || pt === 'hostel' ? pt : 'other',
      location: loc,
      from: '',
      to: '',
      checking: false,
      pricing: null,
      availability: null,
      availabilityChart: null,
      chartLoading: false
    });
  };

  const closeShortStayDialog = () => {
    setShortStayDialog(prev => ({
      ...prev,
      isOpen: false
    }));
  };

  const handleShortStayFieldChange = (e) => {
    const { name, value } = e.target;
    setShortStayDialog(prev => ({
      ...prev,
      [name]: value,
      pricing: null,
      availability: null,
      availabilityChart: null
    }));
  };

  // Resolve which property to use for check: selected type + location from current properties list
  const getEffectiveShortStayProperty = () => {
    const { property, propertyType, location } = shortStayDialog;
    
    // If no property type selected, allow any type
    const typeMatch = (p) => {
      if (!propertyType || propertyType === '') return true;
      if (propertyType === 'pg') return p.propertyType === 'pg';
      if (propertyType === 'hostel') return p.propertyType === 'hostel';
      if (propertyType === 'other') {
        // Match any type that's not pg or hostel
        return !['pg', 'hostel'].includes(p.propertyType);
      }
      // Match exact type
      return p.propertyType === propertyType;
    };
    
    // If no location selected, allow any location
    const locMatch = (p) => {
      if (!location || location === '') return true;
      const city = (p.location?.city || '').toLowerCase();
      const addr = (p.location?.address || '').toLowerCase();
      const searchLoc = location.toLowerCase();
      return city.includes(searchLoc) || addr.includes(searchLoc);
    };
    
    // First check if current property matches
    if (property && typeMatch(property) && locMatch(property)) {
      return property;
    }
    
    // Then search in properties array
    const found = properties.find(p => typeMatch(p) && locMatch(p));
    if (found) return found;
    
    // If still not found and we have filters, try to find any property with matching type OR location
    if (propertyType || location) {
      // Relaxed search: match type OR location
      const relaxedMatch = properties.find(p => {
        const typeOk = !propertyType || typeMatch(p);
        const locOk = !location || locMatch(p);
        return typeOk || locOk; // Match if either condition is met
      });
      return relaxedMatch || null;
    }
    
    // If no filters, return first property
    return properties.length > 0 ? properties[0] : null;
  };

  const handleShortStayCheck = async () => {
    let effective = getEffectiveShortStayProperty();
    
    // If no property found locally, try fetching from backend
    if (!effective) {
      try {
        const params = new URLSearchParams();
        if (shortStayDialog.propertyType && shortStayDialog.propertyType !== 'other') {
          params.append('property_type', shortStayDialog.propertyType);
        }
        if (shortStayDialog.location) {
          params.append('location', shortStayDialog.location);
        }
        params.append('limit', '1');
        params.append('isActive', 'true');
        
        const res = await api.get(`/properties?${params}`);
        if (res.data.data && res.data.data.length > 0) {
          effective = res.data.data[0];
          setShortStayDialog(prev => ({ ...prev, property: effective }));
        }
      } catch (error) {
        console.error('Error fetching property from backend:', error);
      }
    }
    
    // If still no property found, show helpful message
    if (!effective) {
      const typeMsg = shortStayDialog.propertyType ? `type "${shortStayDialog.propertyType}"` : 'any type';
      const locMsg = shortStayDialog.location ? `location "${shortStayDialog.location}"` : 'any location';
      alert(`No property found for ${typeMsg} and ${locMsg}. Please try:\n\n1. Select different filters\n2. Add properties through Admin Panel\n3. Try "All locations" or "All types"`);
      return;
    }
    
    if (!shortStayDialog.from || !shortStayDialog.to) {
      alert('Please select start and end date & time for your short stay.');
      return;
    }

    try {
      setShortStayDialog(prev => ({ ...prev, checking: true }));

      const propertyId = effective._id || effective.propertyId || effective.id;
      if (!propertyId) {
        alert('Property ID not found. Please try again.');
        return;
      }
      
      const [priceRes, availRes] = await Promise.all([
        api.post('/bookings/short-stay/price', {
          property: propertyId,
          from: shortStayDialog.from,
          to: shortStayDialog.to
        }),
        api.post('/bookings/short-stay/check-availability', {
          property: propertyId,
          from: shortStayDialog.from,
          to: shortStayDialog.to
        })
      ]);

      setShortStayDialog(prev => ({
        ...prev,
        checking: false,
        property: effective,
        pricing: priceRes.data?.data || null,
        availability: availRes.data?.data || null,
        chartLoading: true,
        availabilityChart: null
      }));

      const startDate = shortStayDialog.from ? shortStayDialog.from.slice(0, 10) : null;
      const propertyIdForChart = effective._id || effective.propertyId || effective.id;
      if (startDate && propertyIdForChart) {
        try {
          const chartRes = await api.get('/bookings/short-stay/availability-by-date', {
            params: { propertyId: propertyIdForChart, date: startDate }
          });
          setShortStayDialog(prev => ({
            ...prev,
            property: effective,
            availabilityChart: chartRes.data?.data || null,
            chartLoading: false
          }));
        } catch (chartErr) {
          console.error('Chart data error:', chartErr);
          setShortStayDialog(prev => ({ ...prev, availabilityChart: null, chartLoading: false }));
        }
      } else {
        setShortStayDialog(prev => ({ ...prev, chartLoading: false }));
      }
    } catch (error) {
      console.error('Error checking short-stay from home:', error);
      alert(error.response?.data?.message || 'Unable to check price and availability. Please try again.');
      setShortStayDialog(prev => ({ ...prev, checking: false }));
    }
  };

  const handleShortStayBook = () => {
    const effective = getEffectiveShortStayProperty() || shortStayDialog.property;
    if (!effective || !shortStayDialog.from || !shortStayDialog.to) {
      alert('Please select property type, location, and date & time, then click Check Price & Availability.');
      return;
    }
    const { from, to } = shortStayDialog;
    const propertyId = effective._id || effective.propertyId || effective.id;
    if (!propertyId) {
      alert('Property ID not found. Please try again.');
      return;
    }
    const query = new URLSearchParams({ from, to }).toString();

    closeShortStayDialog();
    navigate(`/short-stay/${propertyId}?${query}`, {
      state: { property: effective }
    });
  };

  return (
    <div className="home-page">
      {/* Hero Slider */}
      <div className="slider">
        <Slider {...sliderSettings}>
          {[...Array(4)].map((_, i) => (
            <div key={`slider-${i}`}>
              <img
                src={`/images/p${i + 1}.jpg`}
                alt={`Slider ${i + 1}`}
                className="d-block w-100 slider-image"
                onError={(e) => (e.target.src = '/images/p1.jpg')}
                loading="lazy"
              />
            </div>
          ))}
        </Slider>

        {/* Search Form */}
        <div className="search-accomodation">
          <div className="searchbox-inner">
            <h3>Search For Accommodation</h3>
            <h1>Easiest way to find a PG, corporate PG, hostel & studio room for long term stay</h1>
            <form name="frmSearch" className="frmSearch" id="frmSearch" onSubmit={handleSearch}>
              <div className="input-group">
                <select
                  className="form-control"
                  name="property_type"
                  value={searchForm.property_type}
                  onChange={(e) => setSearchForm({ ...searchForm, property_type: e.target.value })}
                >
                  <option value="all">All Properties</option>
                  <option value="pg">PG</option>
                  <option value="hostel">Hostel</option>
                  <option value="corporate_pg">Corporate PG</option>
                  <option value="studio">Studio Apartment</option>
                </select>
                <input
                  type="text"
                  className="form-control"
                  name="location"
                  placeholder="Enter location"
                  value={searchForm.location}
                  onChange={(e) => setSearchForm({ ...searchForm, location: e.target.value })}
                />
                <div className="input-group-append">
                  <button type="submit" className="search-btn">Search</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Latest Properties */}
      <div className="container-fluid latest-properties-section py-5">
        <div className="container">
          <div className="row mb-4">
            <div className="col-12 text-center">
              <h2 className="section-title-main">Latest Properties</h2>
              <div className="title-underline"></div>
            </div>
          </div>

          <div className="row">
            {properties.slice(0, 16).map((property, index) => (
              <div className="col-lg-3 col-md-6 mb-4" key={property._id || `property-${index}`}>
                <div className="property-card" style={{
                  background: '#fff',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  boxShadow: '0 2px 15px rgba(0,0,0,0.08)',
                  transition: 'all 0.3s ease',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column'
                }}>
                  <div style={{ position: 'relative' }}>
                    <img
                      src={property.images?.[0]?.url || getBedroomImage(index)}
                      alt={property.title}
                      style={{
                        width: '100%',
                        height: '180px',
                        objectFit: 'cover',
                        display: 'block'
                      }}
                      onError={(e) => {
                        e.target.src = getBedroomImage(index);
                        e.target.onerror = null;
                      }}
                      loading="lazy"
                    />
                    {property.featured && (
                      <div style={{
                        position: 'absolute',
                        top: '12px',
                        right: '0',
                        background: '#ff8400',
                        color: '#fff',
                        padding: '2px 12px 2px 8px',
                        fontSize: '11px',
                        fontWeight: '600',
                        borderRadius: '3px 0 0 3px',
                        textTransform: 'uppercase',
                        zIndex: '1'
                      }}>
                        New Arrival
                      </div>
                    )}
                  </div>
                  <div style={{
                    padding: '15px',
                    flexGrow: '1',
                    display: 'flex',
                    flexDirection: 'column'
                  }}>
                    <h3 style={{
                      fontSize: '16px',
                      fontWeight: '700',
                      color: '#333',
                      marginBottom: '6px',
                      lineHeight: '1.3',
                      minHeight: '40px'
                    }}>{property.title}</h3>
                    <div style={{
                      fontSize: '12px',
                      color: '#666',
                      marginBottom: '8px',
                      fontWeight: '500'
                    }}>#{property.propertyId}</div>
                    <div style={{
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#333',
                      marginBottom: '10px',
                      textTransform: 'uppercase'
                    }}>PG IN {property.location?.city?.toUpperCase()}</div>
                    <div style={{
                      fontSize: '12px',
                      color: '#666',
                      marginBottom: '15px',
                      lineHeight: '1.4',
                      minHeight: '34px',
                      display: 'flex',
                      alignItems: 'flex-start',
                      flexGrow: '1'
                    }}>
                      <span style={{
                        color: '#029036',
                        marginRight: '6px',
                        fontSize: '14px',
                        fontWeight: 'bold',
                        lineHeight: '1.4'
                      }}>□</span>
                      <span style={{ fontSize: '12px' }}>
                        {property.location?.address ?
                          property.location.address.split(',').slice(0, 2).join(', ') :
                          'Location not specified'}
                      </span>
                    </div>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      borderTop: '1px solid #eee',
                      paddingTop: '12px',
                      marginTop: 'auto'
                    }}>
                      <div style={{ flex: 1 }}>
                        <div style={{
                          fontSize: '10px',
                          color: '#666',
                          marginBottom: '4px',
                          fontWeight: '500',
                          textTransform: 'uppercase'
                        }}>ACCOMMODATION FOR:</div>
                        <div style={{
                          fontSize: '12px',
                          fontWeight: '600',
                          color: property.accommodationFor === 'male' ? '#007bff' :
                            property.accommodationFor === 'female' ? '#e83e8c' : '#333'
                        }}>
                          {property.accommodationFor === 'male' ? 'MALE' :
                            property.accommodationFor === 'female' ? 'FEMALE' : 'BOTH'}
                        </div>
                      </div>
                      <div style={{ flex: 1, textAlign: 'right' }}>
                        <div style={{
                          fontSize: '10px',
                          color: '#666',
                          marginBottom: '4px',
                          fontWeight: '500',
                          textTransform: 'uppercase'
                        }}>PRICE START FROM:</div>
                        <div style={{
                          fontSize: '16px',
                          fontWeight: '700',
                          color: '#029036'
                        }}>₹ {property.priceRange?.min || 'N/A'}</div>
                      </div>
                    </div>

                    {/* ACTION BUTTONS */}
                    <div style={{
                      display: 'flex',
                      gap: '8px',
                      marginTop: '15px',
                      paddingTop: '15px',
                      borderTop: '1px solid #eee',
                      flexWrap: 'wrap'
                    }}>
                      <button
                        onClick={() => {
                          // Navigate to property details page
                          if (!property._id && !property.propertyId && !property.id) return;
                          const id = property._id || property.propertyId || property.id;
                          navigate(`/property/${id}`, { state: { propertyData: property } });
                        }}
                        style={{
                          flex: 1,
                          background: '#029036',
                          color: '#ffffff',
                          border: 'none',
                          padding: '8px 10px',
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px',
                          whiteSpace: 'nowrap'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = '#027a2f';
                          e.target.style.transform = 'translateY(-1px)';
                          e.target.style.boxShadow = '0 3px 6px rgba(2, 144, 54, 0.3)';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = '#029036';
                          e.target.style.transform = 'translateY(0)';
                          e.target.style.boxShadow = 'none';
                        }}
                      >
                        VIEW DETAILS
                      </button>
                      <button
                        onClick={() => {
                          navigate(`/contact-us`, {
                            state: {
                              propertyId: property._id,
                              propertyTitle: property.title,
                              propertyLocation: `${property.location?.city}, ${property.location?.address}`
                            }
                          });
                        }}
                        style={{
                          flex: 1,
                          background: '#ffffff',
                          color: '#029036',
                          border: '2px solid #029036',
                          padding: '8px 10px',
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px',
                          whiteSpace: 'nowrap'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = '#029036';
                          e.target.style.color = '#ffffff';
                          e.target.style.transform = 'translateY(-1px)';
                          e.target.style.boxShadow = '0 3px 6px rgba(2, 144, 54, 0.3)';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = '#ffffff';
                          e.target.style.color = '#029036';
                          e.target.style.transform = 'translateY(0)';
                          e.target.style.boxShadow = 'none';
                        }}
                      >
                        ENQUIRY NOW
                      </button>
                      <button
                        type="button"
                        onClick={() => openShortStayDialog(property)}
                        style={{
                          flex: 1,
                          maxWidth: '100%',
                          background: '#f3f4f6',
                          color: '#111827',
                          border: '1px dashed #9ca3af',
                          padding: '6px 8px',
                          borderRadius: '4px',
                          fontSize: '10px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px',
                          whiteSpace: 'nowrap',
                          textAlign: 'center'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = '#e5e7eb';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = '#f3f4f6';
                        }}
                      >
                        Short Stay
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* View All Button */}
          <div className="row mt-4">
            <div className="col-12 text-center">
              <Link
                to="/properties"
                className="view-all-btn"
                style={{
                  display: 'inline-block',
                  background: '#029036',
                  color: '#fff',
                  padding: '12px 30px',
                  borderRadius: '5px',
                  fontWeight: '600',
                  textDecoration: 'none',
                  fontSize: '16px',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = '#027a2f';
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 4px 12px rgba(2, 144, 54, 0.3)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = '#029036';
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = 'none';
                }}
              >
                View all →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Post Property / Requirement */}
      <div className="container pt-5 pb-5">
        <div className="row">
          <div className="col-lg-6 col-md-6 col-sm-12 col-12 mb-4">
            <Link to="/partner/post-property" className="post-link">
              <div className="home-post_property post-property-box">
                <h4>Are you PG, Corporate PG, Hostel & Studio Room Owner?</h4>
                <h2>POST YOUR PROPERTY</h2>
                <p className="btn-post-property">Click Here</p>
              </div>
            </Link>
          </div>
          <div className="col-lg-6 col-md-6 col-sm-12 col-12 mb-4">
            <Link to="/post-requirements" className="post-link">
              <div className="home-post_property post-requirement-box">
                <h4>Are you PG, Corporate PG, Hostel & Studio Room Seeker?</h4>
                <h2>POST YOUR REQUIREMENT</h2>
                <p className="btn-post-property">Click Here</p>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Why Choose Intellihost */}
      <div className="container-fluid why-choose-section py-5">
        <div className="container">
          <div className="row mb-5">
            <div className="col-12 text-center">
              <h2 className="section-title-main">Why Choose Intellihost?</h2>
              <div className="title-underline"></div>
            </div>
          </div>
          <div className="row">
            {[
              { img: 'p1.jpg', title: 'Hassel Free Room Search', desc: 'Find your perfect accommodation without any hassle' },
              { img: 'p4.jpg', title: 'Save Time and Effort', desc: 'Quick search and verified listings save your time' },
              { img: 'p7.jpg', title: 'Verified Property', desc: 'All properties are thoroughly verified for your safety' },
              { img: 'p10.jpg', title: 'No Brokerage', desc: 'Direct owner contact, no middlemen, no brokerage' }
            ].map((item, i) => (
              <div className="col-lg-3 col-md-6 col-sm-6 mb-4" key={`feature-${i}`}>
                <div className="feature-box">
                  <div className="feature-image">
                    <img
                      src={`/images/${item.img}`}
                      alt={item.title}
                      className="img-fluid"
                      onError={(e) => {
                        e.target.src = '/images/p1.jpg';
                        e.target.onerror = null;
                      }}
                    />
                  </div>
                  <div className="feature-content">
                    <h5>{item.title}</h5>
                    <p>{item.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Short-Stay Calendar Modal */}
      {shortStayDialog.isOpen && shortStayDialog.property && (
        <div className="short-stay-overlay">
          <div className="short-stay-modal">
            <div className="short-stay-header">
              <h3>Short Stay – {shortStayDialog.property.title}</h3>
              <button
                type="button"
                className="short-stay-close"
                onClick={closeShortStayDialog}
              >
                ×
              </button>
            </div>
            <div className="short-stay-body">
              <p className="short-stay-subtitle">
                Select your date and time to check live availability and estimated rent.
              </p>
              <div className="short-stay-row">
                <div className="short-stay-field">
                  <label>Start Date &amp; Time</label>
                  <input
                    type="datetime-local"
                    name="from"
                    value={shortStayDialog.from}
                    onChange={handleShortStayFieldChange}
                  />
                </div>
                <div className="short-stay-field">
                  <label>End Date &amp; Time</label>
                  <input
                    type="datetime-local"
                    name="to"
                    value={shortStayDialog.to}
                    onChange={handleShortStayFieldChange}
                  />
                </div>
              </div>

              <div className="short-stay-actions-row">
                <button
                  type="button"
                  className="short-stay-check-btn"
                  onClick={handleShortStayCheck}
                  disabled={shortStayDialog.checking}
                >
                  {shortStayDialog.checking ? 'Checking…' : 'Check Price & Availability'}
                </button>

                {shortStayDialog.pricing && (
                  <div className="short-stay-summary">
                    <div className="short-stay-hours">
                      {shortStayDialog.pricing.hours.toFixed(1)} hours selected
                    </div>
                    <div className="short-stay-amount">
                      Est. Rent: ₹{shortStayDialog.pricing.amount}
                    </div>
                    {shortStayDialog.availability && (
                      <div className="short-stay-status">
                        <span
                          className="short-stay-status-dot"
                          data-status={shortStayDialog.availability.status}
                        ></span>
                        {shortStayDialog.availability.status === 'available' && 'Available'}
                        {shortStayDialog.availability.status === 'limited' && 'Limited availability'}
                        {shortStayDialog.availability.status === 'full' && 'Fully booked'}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Property type & location – admin-controlled from Settings */}
              <div className="short-stay-filter-section">
                <div className="short-stay-field">
                  <label>Property type</label>
                  <select
                    name="propertyType"
                    value={shortStayDialog.propertyType}
                    onChange={handleShortStayFieldChange}
                    className="short-stay-select"
                  >
                    {propertyTypesList.length > 0 ? (
                      propertyTypesList.map((t) => (
                        <option key={t._id} value={t.value}>{t.label}</option>
                      ))
                    ) : (
                      <>
                        <option value="pg">PG</option>
                        <option value="hostel">Hostel</option>
                        <option value="other">Other</option>
                      </>
                    )}
                  </select>
                </div>
                <div className="short-stay-field">
                  <label>Location</label>
                  <select
                    name="location"
                    value={shortStayDialog.location}
                    onChange={handleShortStayFieldChange}
                    className="short-stay-select"
                  >
                    <option value="">All locations</option>
                    {(locationsCities.length > 0 ? locationsCities : [...new Set(properties.map(p => p.location?.city).filter(Boolean))].sort()).map(city => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>
              </div>

                {/* Room availability chart by time slot */}
                {shortStayDialog.chartLoading && (
                  <div className="short-stay-chart-wrap">
                    <p className="short-stay-chart-title">Loading availability…</p>
                  </div>
                )}
                {!shortStayDialog.chartLoading && shortStayDialog.availabilityChart?.slots?.length > 0 && (
                  <div className="short-stay-chart-wrap">
                    <p className="short-stay-chart-title">
                      Room availability on {shortStayDialog.from ? shortStayDialog.from.slice(0, 10) : 'selected date'}
                    </p>
                    <div className="short-stay-chart-legend">
                      <span className="short-stay-legend-item available">Available</span>
                      <span className="short-stay-legend-item occupied">Occupied</span>
                    </div>
                    <div className="short-stay-chart-bars">
                      {shortStayDialog.availabilityChart.slots.map((slot, idx) => {
                        const cap = slot.capacity || 1;
                        const availPct = (slot.available / cap) * 100;
                        const occPct = (slot.occupied / cap) * 100;
                        return (
                          <div key={idx} className="short-stay-chart-row">
                            <span className="short-stay-chart-label">{slot.label}</span>
                            <div className="short-stay-chart-bar-track">
                              <div
                                className="short-stay-chart-bar available"
                                style={{ width: `${availPct}%` }}
                                title={`Available: ${slot.available}`}
                              />
                              <div
                                className="short-stay-chart-bar occupied"
                                style={{ width: `${occPct}%` }}
                                title={`Occupied: ${slot.occupied}`}
                              />
                            </div>
                            <span className="short-stay-chart-counts">{slot.available}/{slot.capacity}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

              <div className="short-stay-footer">
                <button
                  type="button"
                  className="short-stay-book-btn"
                  onClick={handleShortStayBook}
                >
                  Book This Short Stay
                </button>
                <button
                  type="button"
                  className="short-stay-cancel-btn"
                  onClick={closeShortStayDialog}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;