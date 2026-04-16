import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import './PostRequirement.css';

const Requirements = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    propertyType: 'all',
    location: {
      city: '',
      area: '',
      state: ''
    },
    budget: {
      min: '',
      max: ''
    },
    accommodationFor: '',
    moveInDate: '',
    duration: '',
    requirements: '',
    amenities: []
  });

  const [loading, setLoading] = useState(false);
  const [cities, setCities] = useState([]);
  const [amenitiesList, setAmenitiesList] = useState([]);
  const [activeRequirements, setActiveRequirements] = useState([]);
  const [showActiveRequirements, setShowActiveRequirements] = useState(false);
  const [showForm, setShowForm] = useState(true);

  const propertyTypes = [
    { value: 'all', label: 'All Types' },
    { value: 'pg', label: 'PG' },
    { value: 'hostel', label: 'Hostel' },
    { value: 'corporate_pg', label: 'Corporate PG' },
    { value: 'studio', label: 'Studio Apartment' },
    { value: 'apartment', label: 'Apartment' },
    { value: 'independent', label: 'Independent House' }
  ];

  const accommodationOptions = [
    { value: '', label: 'Select' },
    { value: 'male', label: 'Male Only' },
    { value: 'female', label: 'Female Only' },
    { value: 'both', label: 'Male/Female' },
    { value: 'family', label: 'Family' },
    { value: 'students', label: 'Students' },
    { value: 'working', label: 'Working Professionals' }
  ];

  const durationOptions = [
    { value: '', label: 'Select Duration' },
    { value: '1-3', label: '1-3 Months' },
    { value: '3-6', label: '3-6 Months' },
    { value: '6-12', label: '6-12 Months' },
    { value: '12+', label: '1 Year+' },
    { value: 'long_term', label: 'Long Term' }
  ];

  // Load initial data
  useEffect(() => {
    fetchCities();
    fetchAmenities();
    fetchActiveRequirements();
  }, []);

  const fetchCities = async () => {
    try {
      const mockCities = [
        'Delhi', 'Mumbai', 'Bangalore', 'Hyderabad', 'Chennai',
        'Kolkata', 'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow'
      ];
      setCities(mockCities);
    } catch (error) {
      console.error('Error fetching cities:', error);
    }
  };

  const fetchAmenities = async () => {
    try {
      const mockAmenities = [
        'WiFi', 'AC', 'Power Backup', 'Parking', 'Security',
        'Lift', 'Geyser', 'Laundry', 'Food', 'Housekeeping',
        'Gym', 'Swimming Pool', 'Garden', 'Water Purifier'
      ];
      setAmenitiesList(mockAmenities);
    } catch (error) {
      console.error('Error fetching amenities:', error);
    }
  };

  const fetchActiveRequirements = async () => {
    try {
      const mockRequirements = [
        {
          id: 1,
          name: 'Rahul Sharma',
          propertyType: 'pg',
          location: { city: 'Bangalore', area: 'Koramangala' },
          budget: { min: '8000', max: '12000' },
          accommodationFor: 'male',
          moveInDate: '2024-01-15',
          status: 'active',
          postedDate: '2024-01-10'
        },
        {
          id: 2,
          name: 'Priya Patel',
          propertyType: 'hostel',
          location: { city: 'Mumbai', area: 'Andheri' },
          budget: { min: '10000', max: '15000' },
          accommodationFor: 'female',
          moveInDate: '2024-01-20',
          status: 'active',
          postedDate: '2024-01-11'
        }
      ];
      setActiveRequirements(mockRequirements);
    } catch (error) {
      console.error('Error fetching requirements:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (type === 'checkbox') {
      if (checked) {
        setFormData(prev => ({
          ...prev,
          amenities: [...prev.amenities, value]
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          amenities: prev.amenities.filter(item => item !== value)
        }));
      }
    } else if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData({
        ...formData,
        [parent]: {
          ...formData[parent],
          [child]: value
        }
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await api.post('/requirements', formData);
      alert('Requirement posted successfully!');

      const newRequirement = {
        id: activeRequirements.length + 1,
        ...formData,
        status: 'active',
        postedDate: new Date().toISOString().split('T')[0]
      };
      setActiveRequirements(prev => [newRequirement, ...prev]);

      setFormData({
        name: '',
        email: '',
        phone: '',
        propertyType: 'all',
        location: {
          city: '',
          area: '',
          state: ''
        },
        budget: {
          min: '',
          max: ''
        },
        accommodationFor: '',
        moveInDate: '',
        duration: '',
        requirements: '',
        amenities: []
      });

      if (window.confirm('Requirement posted! Would you like to browse available properties?')) {
        navigate('/properties');
      }
    } catch (error) {
      alert('Error posting requirement: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const getPropertyTypeLabel = (value) => {
    const type = propertyTypes.find(t => t.value === value);
    return type ? type.label : value;
  };

  const getAccommodationLabel = (value) => {
    const acc = accommodationOptions.find(a => a.value === value);
    return acc ? acc.label : value;
  };

  return (
    <div className="requirements-page">
      {/* Hero Section */}
      <div className="requirements-hero">
        <div className="container">
          <h1>Property Requirement</h1>
          <p className="hero-subtitle">Fill in your requirements and find the perfect accommodation</p>
        </div>
      </div>

      <div className="container">
        {/* Toggle Controls */}
        <div className="toggle-section">
          <div className="toggle-group">
            <button
              type="button"
              className={`toggle-btn ${showForm ? 'active' : ''}`}
              onClick={() => {
                setShowForm(true);
                setShowActiveRequirements(false);
              }}
            >
              Post New Requirement
            </button>
            <button
              type="button"
              className={`toggle-btn ${showActiveRequirements ? 'active' : ''}`}
              onClick={() => {
                setShowActiveRequirements(true);
                setShowForm(false);
              }}
            >
              Active Requirements ({activeRequirements.length})
            </button>
          </div>
        </div>

        {/* Post Requirement Form */}
        {showForm && (
          <div className="requirements-layout">
            <div className="form-column">
              <div className="form-card">
                <div className="form-card-header">
                  <h2>Fill Your Requirements</h2>
                </div>
                <div className="form-card-body">
                  <form onSubmit={handleSubmit}>
                    <div className="form-row">
                      <div className="form-group col-6">
                        <label>Full Name *</label>
                        <input
                          type="text"
                          name="name"
                          className="form-control"
                          value={formData.name}
                          onChange={handleChange}
                          required
                          placeholder="Enter your full name"
                        />
                      </div>
                      <div className="form-group col-6">
                        <label>Email Address *</label>
                        <input
                          type="email"
                          name="email"
                          className="form-control"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          placeholder="Enter your email"
                        />
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group col-6">
                        <label>Phone Number *</label>
                        <input
                          type="tel"
                          name="phone"
                          className="form-control"
                          value={formData.phone}
                          onChange={handleChange}
                          required
                          placeholder="Enter 10-digit mobile number"
                        />
                      </div>
                      <div className="form-group col-6">
                        <label>Property Type *</label>
                        <select
                          name="propertyType"
                          className="form-control"
                          value={formData.propertyType}
                          onChange={handleChange}
                          required
                        >
                          {propertyTypes.map((type) => (
                            <option key={type.value} value={type.value}>
                              {type.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="section-card">
                      <div className="section-card-header">
                        <h3>Location Details</h3>
                      </div>
                      <div className="section-card-body">
                        <div className="form-row">
                          <div className="form-group col-6">
                            <label>City *</label>
                            <select
                              name="location.city"
                              className="form-control"
                              value={formData.location.city}
                              onChange={handleChange}
                              required
                            >
                              <option value="">Select City</option>
                              {cities.map((city, index) => (
                                <option key={index} value={city}>{city}</option>
                              ))}
                            </select>
                          </div>
                          <div className="form-group col-6">
                            <label>Area/Locality</label>
                            <input
                              type="text"
                              name="location.area"
                              className="form-control"
                              value={formData.location.area}
                              onChange={handleChange}
                              placeholder="e.g., Koramangala, Andheri West"
                            />
                          </div>
                        </div>
                        <div className="form-group">
                          <label>State</label>
                          <input
                            type="text"
                            name="location.state"
                            className="form-control"
                            value={formData.location.state}
                            onChange={handleChange}
                            placeholder="e.g., Karnataka, Maharashtra"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="section-card">
                      <div className="section-card-header">
                        <h3>Budget & Duration</h3>
                      </div>
                      <div className="section-card-body">
                        <div className="form-row">
                          <div className="form-group col-6">
                            <label>Minimum Budget (₹)</label>
                            <input
                              type="number"
                              name="budget.min"
                              className="form-control"
                              value={formData.budget.min}
                              onChange={handleChange}
                              placeholder="e.g., 8000"
                            />
                          </div>
                          <div className="form-group col-6">
                            <label>Maximum Budget (₹)</label>
                            <input
                              type="number"
                              name="budget.max"
                              className="form-control"
                              value={formData.budget.max}
                              onChange={handleChange}
                              placeholder="e.g., 15000"
                            />
                          </div>
                        </div>
                        <div className="form-row">
                          <div className="form-group col-6">
                            <label>Move-in Date</label>
                            <input
                              type="date"
                              name="moveInDate"
                              className="form-control"
                              value={formData.moveInDate}
                              onChange={handleChange}
                            />
                          </div>
                          <div className="form-group col-6">
                            <label>Stay Duration</label>
                            <select
                              name="duration"
                              className="form-control"
                              value={formData.duration}
                              onChange={handleChange}
                            >
                              {durationOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="section-card">
                      <div className="section-card-header">
                        <h3>Preferences</h3>
                      </div>
                      <div className="section-card-body">
                        <div className="form-row">
                          <div className="form-group col-6">
                            <label>Accommodation For</label>
                            <select
                              name="accommodationFor"
                              className="form-control"
                              value={formData.accommodationFor}
                              onChange={handleChange}
                            >
                              {accommodationOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <div className="form-group">
                          <label>Preferred Amenities</label>
                          <div className="amenities-check-grid">
                            {amenitiesList.map((amenity, index) => (
                              <div key={index} className="amenity-check-item">
                                <label className="checkbox-label">
                                  <input
                                    type="checkbox"
                                    value={amenity}
                                    checked={formData.amenities.includes(amenity)}
                                    onChange={handleChange}
                                  />
                                  <span className="checkbox-custom"></span>
                                  <span className="amenity-text">{amenity}</span>
                                </label>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Additional Requirements</label>
                      <textarea
                        name="requirements"
                        className="form-control"
                        rows="4"
                        value={formData.requirements}
                        onChange={handleChange}
                        placeholder="Please specify any other requirements, preferences, or special needs..."
                      />
                      <span className="field-hint">Mention room preferences, food preferences, visitors policy, etc.</span>
                    </div>

                    <div className="form-actions">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => navigate('/')}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                      >
                        {loading ? 'Posting...' : 'Post Requirement'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="sidebar-column">
              <div className="info-card">
                <div className="info-card-header">
                  <h3>Benefits of Posting Requirements</h3>
                </div>
                <div className="info-card-body">
                  <ul className="benefits-list">
                    <li>Get personalized property matches</li>
                    <li>Property owners contact you directly</li>
                    <li>Save time in property search</li>
                    <li>Verified property listings only</li>
                    <li>Free service - no charges</li>
                  </ul>
                </div>
              </div>

              <div className="info-card help-card">
                <div className="info-card-header">
                  <h3>Need Immediate Help?</h3>
                </div>
                <div className="info-card-body">
                  <p>
                    <strong>Call us:</strong> 1800-XXX-XXXX
                  </p>
                  <button
                    className="btn btn-primary btn-block"
                    onClick={() => navigate('/contact-us')}
                  >
                    Contact Support
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Active Requirements View */}
        {showActiveRequirements && (
          <div className="active-requirements-card">
            <div className="active-requirements-header">
              <h2>Active Requirements</h2>
              <button
                className="btn btn-outline"
                onClick={() => {
                  setShowForm(true);
                  setShowActiveRequirements(false);
                }}
              >
                Post New Requirement
              </button>
            </div>
            <div className="active-requirements-body">
              {activeRequirements.length === 0 ? (
                <div className="empty-state">
                  <p>No active requirements found.</p>
                  <button
                    className="btn btn-primary"
                    onClick={() => {
                      setShowForm(true);
                      setShowActiveRequirements(false);
                    }}
                  >
                    Post Your First Requirement
                  </button>
                </div>
              ) : (
                <div className="table-wrapper">
                  <table className="requirements-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Property Type</th>
                        <th>Location</th>
                        <th>Budget</th>
                        <th>Accommodation</th>
                        <th>Move-in Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeRequirements.map((req) => (
                        <tr key={req.id}>
                          <td>{req.name}</td>
                          <td>
                            <span className="badge badge-info">
                              {getPropertyTypeLabel(req.propertyType)}
                            </span>
                          </td>
                          <td>
                            {req.location.area && `${req.location.area}, `}{req.location.city}
                          </td>
                          <td>
                            {req.budget.min && req.budget.max
                              ? `₹${req.budget.min} - ₹${req.budget.max}`
                              : 'Flexible'
                            }
                          </td>
                          <td>{getAccommodationLabel(req.accommodationFor)}</td>
                          <td>{req.moveInDate || 'Flexible'}</td>
                          <td>
                            <span className="badge badge-success">{req.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Requirements;