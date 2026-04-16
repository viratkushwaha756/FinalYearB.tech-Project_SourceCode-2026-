import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import './PostProperty.css';

const PostProperty = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    title: '',
    propertyType: 'pg',
    description: '',
    location: {
      address: '',
      city: '',
      state: 'Gujarat',
      pincode: ''
    },
    accommodationFor: 'male',
    priceRange: {
      min: '',
      max: ''
    },
    amenities: [],
    rooms: {
      total: '',
      available: ''
    },
    contact: {
      phone: '',
      email: '',
      whatsapp: ''
    },
    breakfast: {
      included: false,
      price: ''
    },
    deposit: '',
    images: []
  });

  const [loading, setLoading] = useState(false);
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  const propertyTypes = [
    { value: 'pg', label: 'PG (Paying Guest)' },
    { value: 'hostel', label: 'Hostel' },
    { value: 'corporate_pg', label: 'Corporate PG' },
    { value: 'studio', label: 'Studio Apartment' },
    { value: 'apartment', label: 'Apartment' }
  ];

  const accommodationTypes = [
    { value: 'male', label: 'Male Only' },
    { value: 'female', label: 'Female Only' },
    { value: 'both', label: 'Both Male & Female' }
  ];

  const amenitiesList = [
    { id: 'wifi', label: 'WiFi' },
    { id: 'ac', label: 'Air Conditioning' },
    { id: 'tv', label: 'TV' },
    { id: 'geyser', label: 'Geyser' },
    { id: 'washing_machine', label: 'Washing Machine' },
    { id: 'fridge', label: 'Refrigerator' },
    { id: 'parking', label: 'Parking' },
    { id: 'cctv', label: 'CCTV Security' },
    { id: 'power_backup', label: 'Power Backup' },
    { id: 'water_purifier', label: 'Water Purifier' },
    { id: 'housekeeping', label: 'Housekeeping' },
    { id: 'gym', label: 'Gym' }
  ];

  const steps = [
    { number: 1, label: 'Basic Info' },
    { number: 2, label: 'Location & Pricing' },
    { number: 3, label: 'Amenities' },
    { number: 4, label: 'Contact Details' },
    { number: 5, label: 'Review & Submit' }
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData({
        ...formData,
        [parent]: {
          ...formData[parent],
          [child]: type === 'checkbox' ? checked : value
        }
      });
    } else {
      setFormData({
        ...formData,
        [name]: type === 'checkbox' ? checked : value
      });
    }
  };

  const handleAmenityToggle = (amenityId) => {
    setSelectedAmenities(prev => {
      const newAmenities = prev.includes(amenityId)
        ? prev.filter(id => id !== amenityId)
        : [...prev, amenityId];

      setFormData({
        ...formData,
        amenities: newAmenities
      });

      return newAmenities;
    });
  };

  const handleNextStep = () => {
    if (validateStep(step)) {
      setStep(prev => Math.min(prev + 1, steps.length));
    }
  };

  const handlePrevStep = () => {
    setStep(prev => Math.max(prev - 1, 1));
  };

  const validateStep = (stepNumber) => {
    switch (stepNumber) {
      case 1:
        return formData.title && formData.propertyType && formData.description;
      case 2:
        return formData.location.address && formData.location.city && formData.priceRange.min;
      case 3:
        return true;
      case 4:
        return formData.contact.phone && formData.contact.email;
      default:
        return true;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let uploadedImages = [];
      if (imageFiles.length > 0) {
        const fd = new FormData();
        imageFiles.forEach((f) => fd.append('images', f));
        const uploadRes = await api.post('/upload/multiple', fd, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        const files = Array.isArray(uploadRes.data?.files) ? uploadRes.data.files : [];
        uploadedImages = files.map((f) => ({
          url: f.path,
          thumbnail: f.path,
          alt: formData.title || 'Property image'
        }));
      }

      const finalData = {
        ...formData,
        amenities: selectedAmenities,
        images: uploadedImages
      };

      await api.post('/properties', finalData);
      alert('Property posted successfully!');
      navigate('/partner/properties');
    } catch (error) {
      alert('Error posting property: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleSelectImages = (e) => {
    const files = Array.from(e.target.files || []);
    setImageFiles(files);
    const previews = files.map((f) => URL.createObjectURL(f));
    setImagePreviews(previews);
  };

  const clearSelectedImages = () => {
    imagePreviews.forEach((u) => {
      try { URL.revokeObjectURL(u); } catch (_) {}
    });
    setImagePreviews([]);
    setImageFiles([]);
  };

  const renderStepContent = () => {
    switch (step) {
      case 1:
        return (
          <div className="step-content">
            <div className="step-header">
              <h3>Basic Information</h3>
              <p>Start by telling us about your property</p>
            </div>

            <div className="form-section">
              <div className="form-group">
                <label>Property Title *</label>
                <input
                  type="text"
                  name="title"
                  className="form-control"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g., Premium PG near Vastrapur Lake"
                  required
                />
                <div className="form-hint">Make it descriptive and attractive</div>
              </div>

              <div className="form-group">
                <label>Property Type *</label>
                <div className="property-type-grid">
                  {propertyTypes.map((type) => (
                    <div
                      key={type.value}
                      className={`property-type-card ${formData.propertyType === type.value ? 'selected' : ''}`}
                      onClick={() => setFormData({ ...formData, propertyType: type.value })}
                    >
                      <div className="type-label">{type.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Description *</label>
                <textarea
                  name="description"
                  className="form-control"
                  rows="6"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe your property in detail. Include room features, facilities, nearby attractions..."
                  required
                />
                <div className="form-hint">Minimum 100 characters recommended</div>
                <div className="char-count">{formData.description.length} characters</div>
              </div>

              <div className="form-group">
                <label>Upload Images</label>
                {imagePreviews.length > 0 && (
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '10px' }}>
                    {imagePreviews.map((src, idx) => (
                      <img
                        key={`${src}-${idx}`}
                        src={src}
                        alt="Preview"
                        style={{ width: '90px', height: '70px', objectFit: 'cover', borderRadius: '6px', border: '1px dashed #9ca3af' }}
                      />
                    ))}
                    <button type="button" className="btn btn-secondary" onClick={clearSelectedImages}>
                      Clear
                    </button>
                  </div>
                )}
                <input type="file" accept="image/*" multiple onChange={handleSelectImages} />
                <div className="form-hint">You can select up to 10 images (max 5MB each).</div>
              </div>

              <div className="form-group">
                <label>Accommodation For *</label>
                <div className="accommodation-grid">
                  {accommodationTypes.map((type) => (
                    <div
                      key={type.value}
                      className={`accommodation-card ${formData.accommodationFor === type.value ? 'selected' : ''}`}
                      onClick={() => setFormData({ ...formData, accommodationFor: type.value })}
                    >
                      <div className="accommodation-label">{type.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="step-content">
            <div className="step-header">
              <h3>Location & Pricing</h3>
              <p>Where is your property and what's the cost?</p>
            </div>

            <div className="form-section">
              <div className="form-group">
                <label>Full Address *</label>
                <input
                  type="text"
                  name="location.address"
                  className="form-control"
                  value={formData.location.address}
                  onChange={handleChange}
                  placeholder="Complete address including landmark"
                  required
                />
              </div>

              <div className="row">
                <div className="col-md-6">
                  <div className="form-group">
                    <label>City *</label>
                    <input
                      type="text"
                      name="location.city"
                      className="form-control"
                      value={formData.location.city}
                      onChange={handleChange}
                      placeholder="e.g., Ahmedabad"
                      required
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="form-group">
                    <label>State *</label>
                    <select
                      name="location.state"
                      className="form-control"
                      value={formData.location.state}
                      onChange={handleChange}
                      required
                    >
                      <option value="Gujarat">Gujarat</option>
                      <option value="Maharashtra">Maharashtra</option>
                      <option value="Delhi">Delhi</option>
                      <option value="Karnataka">Karnataka</option>
                      <option value="Rajasthan">Rajasthan</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="row">
                <div className="col-md-6">
                  <div className="form-group">
                    <label>Pincode</label>
                    <input
                      type="text"
                      name="location.pincode"
                      className="form-control"
                      value={formData.location.pincode}
                      onChange={handleChange}
                      placeholder="e.g., 380015"
                      pattern="[0-9]{6}"
                      maxLength="6"
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="form-group">
                    <label>Total Rooms</label>
                    <input
                      type="number"
                      name="rooms.total"
                      className="form-control"
                      value={formData.rooms.total}
                      onChange={handleChange}
                      placeholder="Total number of rooms"
                      min="1"
                    />
                  </div>
                </div>
              </div>

              <div className="pricing-section">
                <h4>Pricing Details</h4>

                <div className="row">
                  <div className="col-md-6">
                    <div className="form-group">
                      <label>Monthly Rent (₹) *</label>
                      <div className="input-with-icon">
                        <span className="input-icon">₹</span>
                        <input
                          type="number"
                          name="priceRange.min"
                          className="form-control"
                          value={formData.priceRange.min}
                          onChange={handleChange}
                          placeholder="e.g., 5000"
                          required
                          min="0"
                        />
                      </div>
                      <div className="form-hint">Minimum monthly rent</div>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-group">
                      <label>Maximum Rent (₹)</label>
                      <div className="input-with-icon">
                        <span className="input-icon">₹</span>
                        <input
                          type="number"
                          name="priceRange.max"
                          className="form-control"
                          value={formData.priceRange.max}
                          onChange={handleChange}
                          placeholder="e.g., 8000"
                          min="0"
                        />
                      </div>
                      <div className="form-hint">Leave empty for fixed price</div>
                    </div>
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-6">
                    <div className="form-group">
                      <label>Security Deposit (₹)</label>
                      <div className="input-with-icon">
                        <span className="input-icon">₹</span>
                        <input
                          type="number"
                          name="deposit"
                          className="form-control"
                          value={formData.deposit}
                          onChange={handleChange}
                          placeholder="e.g., 10000"
                          min="0"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-group">
                      <label>Food Included?</label>
                      <div className="checkbox-group">
                        <label className="checkbox-label">
                          <input
                            type="checkbox"
                            name="breakfast.included"
                            checked={formData.breakfast.included}
                            onChange={handleChange}
                          />
                          <span className="checkbox-custom"></span>
                          <span>Breakfast Included</span>
                        </label>
                        {formData.breakfast.included && (
                          <div className="input-with-icon" style={{ marginTop: '10px' }}>
                            <span className="input-icon">₹</span>
                            <input
                              type="number"
                              name="breakfast.price"
                              className="form-control"
                              value={formData.breakfast.price}
                              onChange={handleChange}
                              placeholder="Additional cost for food"
                              min="0"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="step-content">
            <div className="step-header">
              <h3>Amenities & Features</h3>
              <p>Select all amenities available at your property</p>
            </div>

            <div className="form-section">
              <div className="amenities-grid">
                {amenitiesList.map((amenity) => (
                  <div
                    key={amenity.id}
                    className={`amenity-card ${selectedAmenities.includes(amenity.id) ? 'selected' : ''}`}
                    onClick={() => handleAmenityToggle(amenity.id)}
                  >
                    <div className="amenity-label">{amenity.label}</div>
                    <div className="amenity-check">
                      ✓
                    </div>
                  </div>
                ))}
              </div>

              <div className="amenities-summary">
                <h4>Selected Amenities ({selectedAmenities.length})</h4>
                {selectedAmenities.length > 0 ? (
                  <div className="selected-amenities">
                    {selectedAmenities.map(amenityId => {
                      const amenity = amenitiesList.find(a => a.id === amenityId);
                      return (
                        <span key={amenityId} className="selected-amenity-tag">
                          {amenity.label}
                        </span>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-muted">No amenities selected yet</p>
                )}
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="step-content">
            <div className="step-header">
              <h3>Contact Details</h3>
              <p>How can interested tenants reach you?</p>
            </div>

            <div className="form-section">
              <div className="row">
                <div className="col-md-6">
                  <div className="form-group">
                    <label>Phone Number *</label>
                    <div className="input-with-icon">
                      <span className="input-icon">📱</span>
                      <input
                        type="tel"
                        name="contact.phone"
                        className="form-control"
                        value={formData.contact.phone}
                        onChange={handleChange}
                        placeholder="e.g., 9876543210"
                        required
                        pattern="[0-9]{10}"
                        maxLength="10"
                      />
                    </div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="form-group">
                    <label>Email Address *</label>
                    <div className="input-with-icon">
                      <span className="input-icon">✉️</span>
                      <input
                        type="email"
                        name="contact.email"
                        className="form-control"
                        value={formData.contact.email}
                        onChange={handleChange}
                        placeholder="e.g., owner@example.com"
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label>WhatsApp Number</label>
                <div className="input-with-icon">
                  <span className="input-icon">💬</span>
                  <input
                    type="tel"
                    name="contact.whatsapp"
                    className="form-control"
                    value={formData.contact.whatsapp}
                    onChange={handleChange}
                    placeholder="Optional WhatsApp number"
                    pattern="[0-9]{10}"
                    maxLength="10"
                  />
                </div>
              </div>

              <div className="contact-tips">
                <div className="tip-icon">💡</div>
                <div className="tip-content">
                  <h5>Contact Information Tips</h5>
                  <ul>
                    <li>Use a dedicated phone number for property enquiries</li>
                    <li>Respond to enquiries within 24 hours for better results</li>
                    <li>WhatsApp numbers receive 3x more responses</li>
                    <li>Keep your email professional</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="step-content">
            <div className="step-header">
              <h3>Review & Submit</h3>
              <p>Review your property details before submitting</p>
            </div>

            <div className="review-section">
              <div className="review-card">
                <div className="review-header">
                  <h4>Property Overview</h4>
                  <button
                    type="button"
                    className="edit-btn"
                    onClick={() => setStep(1)}
                  >
                    Edit
                  </button>
                </div>
                <div className="review-content">
                  <div className="review-item">
                    <span className="review-label">Title:</span>
                    <span className="review-value">{formData.title}</span>
                  </div>
                  <div className="review-item">
                    <span className="review-label">Type:</span>
                    <span className="review-value">
                      {propertyTypes.find(t => t.value === formData.propertyType)?.label}
                    </span>
                  </div>
                  <div className="review-item">
                    <span className="review-label">Description:</span>
                    <span className="review-value">{formData.description.substring(0, 100)}...</span>
                  </div>
                </div>
              </div>

              <div className="review-card">
                <div className="review-header">
                  <h4>Location & Pricing</h4>
                  <button
                    type="button"
                    className="edit-btn"
                    onClick={() => setStep(2)}
                  >
                    Edit
                  </button>
                </div>
                <div className="review-content">
                  <div className="review-item">
                    <span className="review-label">Address:</span>
                    <span className="review-value">{formData.location.address}</span>
                  </div>
                  <div className="review-item">
                    <span className="review-label">City:</span>
                    <span className="review-value">{formData.location.city}</span>
                  </div>
                  <div className="review-item">
                    <span className="review-label">Price:</span>
                    <span className="review-value">
                      ₹{formData.priceRange.min}
                      {formData.priceRange.max && ` - ₹${formData.priceRange.max}`} /month
                    </span>
                  </div>
                  {formData.deposit && (
                    <div className="review-item">
                      <span className="review-label">Deposit:</span>
                      <span className="review-value">₹{formData.deposit}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="review-card">
                <div className="review-header">
                  <h4>Amenities ({selectedAmenities.length})</h4>
                  <button
                    type="button"
                    className="edit-btn"
                    onClick={() => setStep(3)}
                  >
                    Edit
                  </button>
                </div>
                <div className="review-content">
                  {selectedAmenities.length > 0 ? (
                    <div className="amenities-review">
                      {selectedAmenities.slice(0, 6).map(amenityId => {
                        const amenity = amenitiesList.find(a => a.id === amenityId);
                        return (
                          <span key={amenityId} className="amenity-review-tag">
                            {amenity.label}
                          </span>
                        );
                      })}
                      {selectedAmenities.length > 6 && (
                        <span className="amenity-review-tag more">
                          +{selectedAmenities.length - 6} more
                        </span>
                      )}
                    </div>
                  ) : (
                    <p className="text-muted">No amenities selected</p>
                  )}
                </div>
              </div>

              <div className="review-card">
                <div className="review-header">
                  <h4>Contact Details</h4>
                  <button
                    type="button"
                    className="edit-btn"
                    onClick={() => setStep(4)}
                  >
                    Edit
                  </button>
                </div>
                <div className="review-content">
                  <div className="review-item">
                    <span className="review-label">Phone:</span>
                    <span className="review-value">{formData.contact.phone}</span>
                  </div>
                  <div className="review-item">
                    <span className="review-label">Email:</span>
                    <span className="review-value">{formData.contact.email}</span>
                  </div>
                  {formData.contact.whatsapp && (
                    <div className="review-item">
                      <span className="review-label">WhatsApp:</span>
                      <span className="review-value">{formData.contact.whatsapp}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="final-check">
                <label className="checkbox-label">
                  <input type="checkbox" required />
                  <span className="checkbox-custom"></span>
                  <span>
                    I confirm that all information provided is accurate and I agree to the
                    <a href="/terms" target="_blank" rel="noopener noreferrer"> Terms & Conditions</a>
                  </span>
                </label>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const getStepProgress = () => {
    return (step / steps.length) * 100;
  };

  return (
    <div className="post-property-page">
      {/* Hero Section */}
      <div className="post-property-hero">
        <div className="container">
          <div className="hero-content">
            <h1>List Your Property</h1>
            <p className="hero-subtitle">Reach thousands of potential tenants in five simple steps</p>
            <div className="hero-stats">
              <div className="stat-item">
                <div className="stat-number">2,500+</div>
                <div className="stat-label">Active Partners</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">95%</div>
                <div className="stat-label">Occupancy Rate</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">24h</div>
                <div className="stat-label">Avg. Response Time</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="post-property-container">
          {/* Progress Steps */}
          <div className="progress-steps">
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${getStepProgress()}%` }}
              ></div>
            </div>
            <div className="steps-container">
              {steps.map((stepItem) => (
                <div
                  key={stepItem.number}
                  className={`step-item ${stepItem.number === step ? 'active' : ''} ${stepItem.number < step ? 'completed' : ''}`}
                  onClick={() => stepItem.number <= step && setStep(stepItem.number)}
                >
                  <div className="step-number">
                    {stepItem.number}
                  </div>
                  <div className="step-label">{stepItem.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Form Container */}
          <div className="form-container">
            <form onSubmit={handleSubmit}>
              {renderStepContent()}

              <div className="form-actions">
                {step > 1 && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handlePrevStep}
                  >
                    ← Previous
                  </button>
                )}

                {step < steps.length ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleNextStep}
                    disabled={!validateStep(step)}
                  >
                    Next Step →
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="btn btn-success"
                    disabled={loading || !validateStep(step)}
                  >
                    {loading ? (
                      <>Posting...</>
                    ) : (
                      <>Submit Property</>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => navigate('/partner/properties')}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>

          {/* Tips Sidebar */}
          <div className="tips-sidebar">
            <div className="tip-card">
              <div className="tip-icon">💡</div>
              <h4>Tips for Better Results</h4>
              <ul>
                <li>
                  <strong>Complete Profile:</strong> Fill all details for 5x more enquiries
                </li>
                <li>
                  <strong>Quality Photos:</strong> Add clear, well-lit photos of all rooms
                </li>
                <li>
                  <strong>Be Responsive:</strong> Reply to enquiries within 2 hours
                </li>
                <li>
                  <strong>Accurate Pricing:</strong> Competitive pricing attracts more tenants
                </li>
                <li>
                  <strong>Highlight Amenities:</strong> Modern amenities increase interest
                </li>
              </ul>
            </div>

            <div className="support-card">
              <div className="support-icon">🛟</div>
              <h4>Need Help?</h4>
              <p>Our support team is here to help you</p>
              <div className="support-actions">
                <button className="support-btn">
                  Live Chat
                </button>
                <button className="support-btn">
                  Call Support
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostProperty;