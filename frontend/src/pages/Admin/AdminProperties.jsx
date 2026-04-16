import React, { useState, useEffect, useRef } from 'react';
import api from '../../utils/api';
import { getImageUrl } from '../../utils/imageUtils';
import './AdminProperties.css';

const AdminProperties = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const lastFetchIdRef = useRef(0);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ propertyType: '', city: '', isActive: 'true' });
  const [showForm, setShowForm] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [availableLocations, setAvailableLocations] = useState({ cities: [], states: [] });
  const [propertyTypesCatalog, setPropertyTypesCatalog] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    propertyType: 'pg',
    description: '',
    price: '',
    location: { city: '', address: '', area: '', state: '', pincode: '' },
    accommodationFor: 'both',
    amenities: [],
    images: [],
    isActive: true,
    featured: false,
    shortStayEnabled: false,
    shortStayConfig: { hourlyRate: 50, oneDayRate: 600 }
  });

  useEffect(() => {
    fetchProperties();
    fetchCatalog();
  }, [search, filters]);

  const fetchCatalog = async () => {
    try {
      const [locRes, typesRes] = await Promise.all([
        api.get('/settings/locations/all'),
        api.get('/settings/property-types/all')
      ]);

      if (locRes.data?.success && Array.isArray(locRes.data.data)) {
        const cities = [...new Set(locRes.data.data.map(l => l.city).filter(Boolean))].map(s => String(s)).sort();
        const states = [...new Set(locRes.data.data.map(l => l.state).filter(Boolean))].map(s => String(s)).sort();
        setAvailableLocations({ cities, states });
      }

      if (typesRes.data?.success && Array.isArray(typesRes.data.data)) {
        setPropertyTypesCatalog(typesRes.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching catalog:', error);
    }
  };

  const fetchProperties = async () => {
    const fetchId = ++lastFetchIdRef.current;
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (filters.propertyType) params.append('propertyType', filters.propertyType);
      if (filters.city) params.append('city', filters.city);
      if (filters.isActive !== '') params.append('isActive', filters.isActive);

      const res = await api.get(`/admin/properties?${params}`);
      // Prevent stale responses from overwriting newer state (e.g. after delete)
      if (fetchId !== lastFetchIdRef.current) return;
      setProperties(res.data.data || []);
    } catch (error) {
      if (fetchId !== lastFetchIdRef.current) return;
      console.error('Error fetching properties:', error);
    } finally {
      if (fetchId !== lastFetchIdRef.current) return;
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Validate required fields
      if (!formData.title || !formData.propertyType || !formData.location.city || !formData.price) {
        alert('Please fill in all required fields: Title, Property Type, City, and Price');
        return;
      }

      let payload = { ...formData };

      // Upload new images (if selected) and store paths in MongoDB
      if (imageFiles.length > 0) {
        const fd = new FormData();
        imageFiles.forEach((f) => fd.append('images', f));

        const uploadRes = await api.post('/upload/multiple', fd, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });

        const uploaded = Array.isArray(uploadRes.data?.files) ? uploadRes.data.files : [];
        const uploadedImages = uploaded.map((f) => ({
          url: f.path,
          thumbnail: f.path,
          alt: formData.title || 'Property image'
        }));

        payload.images = [...(payload.images || []), ...uploadedImages];
      }

      let res;
      if (editingProperty) {
        const id = editingProperty._id || editingProperty.id;
        if (!id) {
          alert('Error: Property ID not found');
          console.error('Editing property missing ID:', editingProperty);
          return;
        }
        console.log('Updating property ID:', id, 'Payload:', payload);
        res = await api.put(`/admin/properties/${id}`, payload);
        console.log('Update response:', res.data);
        if (res.data?.success) {
          alert('Property updated successfully');
        } else {
          alert(res.data?.message || 'Failed to update property');
          return;
        }
      } else {
        console.log('Creating new property with payload:', payload);
        res = await api.post('/admin/properties', payload);
        console.log('Create response:', res.data);
        if (res.data?.success) {
          alert('Property created successfully');
        } else {
          alert(res.data?.message || 'Failed to create property');
          return;
        }
      }
      setShowForm(false);
      setEditingProperty(null);
      resetForm();
      fetchProperties();
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || 'Error saving property';
      console.error('Save error:', error);
      console.error('Error response:', error.response?.data);
      alert(`Error: ${errorMsg}`);
    }
  };

  const handleDelete = async (id) => {
    if (!id) {
      alert('Error: Property ID is missing');
      return;
    }
    if (!window.confirm('Are you sure you want to delete this property? This will permanently remove it from the database, admin dashboard, and home page.')) return;
    
    const idStr = String(id);
    
    try {
      console.log('Deleting property with ID:', idStr);
      const res = await api.delete(`/admin/properties/${idStr}`);
      console.log('Delete response:', res.data);
      
      if (res.data?.success) {
        // Optimistic UI update - remove immediately from admin dashboard
        setProperties((prev) => {
          if (!Array.isArray(prev)) return prev;
          return prev.filter((p) => {
            const pId = String(p?._id || p?.id || p?.propertyId || '');
            return pId !== idStr;
          });
        });
        
        alert('Property deleted successfully! It has been removed from MongoDB, admin dashboard, and will disappear from the home page.');
        
        // Re-fetch to ensure UI is in sync with backend
        fetchProperties();
      } else {
        alert(res.data?.message || 'Failed to delete property');
      }
    } catch (error) {
      // If it's already deleted in DB, treat as success and remove from UI
      if (error?.response?.status === 404) {
        // Remove from UI immediately
        setProperties((prev) => {
          if (!Array.isArray(prev)) return prev;
          return prev.filter((p) => {
            const pId = String(p?._id || p?.id || p?.propertyId || '');
            return pId !== idStr;
          });
        });
        alert('Property already deleted. Removed from dashboard.');
        fetchProperties();
        return;
      }
      const errorMsg = error.response?.data?.message || error.message || 'Error deleting property';
      console.error('Delete error:', error);
      console.error('Error response:', error.response?.data);
      alert(`Error: ${errorMsg}`);
    }
  };

  const handleSelectImages = (e) => {
    const files = Array.from(e.target.files || []);
    setImageFiles(files);
    const previews = files.map((f) => URL.createObjectURL(f));
    setImagePreviews(previews);
  };

  const removeExistingImage = (idx) => {
    const next = Array.isArray(formData.images) ? [...formData.images] : [];
    next.splice(idx, 1);
    setFormData({ ...formData, images: next });
  };

  const clearNewImages = () => {
    imagePreviews.forEach((u) => {
      try { URL.revokeObjectURL(u); } catch (_) {}
    });
    setImagePreviews([]);
    setImageFiles([]);
  };

  const handleEdit = (property) => {
    console.log('Editing property:', property);
    setEditingProperty(property);
    setFormData({
      title: property.title || '',
      propertyType: property.propertyType || 'pg',
      description: property.description || '',
      price: property.price || property.priceRange?.min || '',
      location: {
        city: property.location?.city || '',
        address: property.location?.address || '',
        area: property.location?.area || '',
        state: property.location?.state || '',
        pincode: property.location?.pincode || ''
      },
      accommodationFor: property.accommodationFor || 'both',
      amenities: property.amenities || [],
      images: property.images || [],
      isActive: property.isActive !== undefined ? property.isActive : true,
      featured: property.featured || false,
      shortStayEnabled: property.shortStayEnabled || false,
      shortStayConfig: {
        hourlyRate: property.shortStayConfig?.hourlyRate ?? 50,
        oneDayRate: property.shortStayConfig?.oneDayRate ?? 600
      }
    });
    clearNewImages();
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      propertyType: 'pg',
      description: '',
      price: '',
      location: { city: '', address: '', area: '', state: '', pincode: '' },
      accommodationFor: 'both',
      amenities: [],
      images: [],
      isActive: true,
      featured: false,
      shortStayEnabled: false,
      shortStayConfig: { hourlyRate: 50, oneDayRate: 600 }
    });
    clearNewImages();
    setEditingProperty(null);
  };

  const formatPropertyTypeLabel = (value) => {
    if (!value) return '';
    const key = String(value).toLowerCase();
    const fromCatalog = propertyTypesCatalog.find(t => String(t.value).toLowerCase() === key);
    return fromCatalog?.label || String(value).replace(/_/g, ' ').toUpperCase();
  };

  return (
    <div className="admin-properties">
      <div className="admin-page-header">
        <div>
          <h1>Properties Management</h1>
          <p>Create, update, and manage all properties</p>
        </div>
        <button className="btn-admin-primary" onClick={() => { resetForm(); setShowForm(true); }}>
          <i className="fas fa-plus"></i> Add Property
        </button>
      </div>

      {showForm && (
        <div className="admin-form-modal">
          <div className="admin-form-content">
            <div className="admin-form-header">
              <h2>{editingProperty ? 'Edit Property' : 'Add New Property'}</h2>
              <button className="admin-form-close" onClick={() => { setShowForm(false); resetForm(); }}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="admin-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Property Title *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Property Type *</label>
                  <select
                    value={formData.propertyType}
                    onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
                    required
                  >
                    {propertyTypesCatalog.length === 0 ? (
                      <>
                        <option value="pg">PG</option>
                        <option value="hostel">Hostel</option>
                        <option value="corporate_pg">Corporate PG</option>
                        <option value="studio">Studio</option>
                        <option value="apartment">Apartment</option>
                        <option value="house">House</option>
                      </>
                    ) : (
                      propertyTypesCatalog.map((t) => (
                        <option key={t._id || t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>City *</label>
                  <input
                    type="text"
                    list="cities-list"
                    value={formData.location.city}
                    onChange={(e) => setFormData({
                      ...formData,
                      location: { ...formData.location, city: e.target.value }
                    })}
                    placeholder="Enter or select city"
                    required
                  />
                  <datalist id="cities-list">
                    {availableLocations.cities.map(city => (
                      <option key={city} value={city} />
                    ))}
                  </datalist>
                </div>
                <div className="form-group">
                  <label>State *</label>
                  <input
                    type="text"
                    list="states-list"
                    value={formData.location.state}
                    onChange={(e) => setFormData({
                      ...formData,
                      location: { ...formData.location, state: e.target.value }
                    })}
                    placeholder="Enter or select state"
                    required
                  />
                  <datalist id="states-list">
                    {availableLocations.states.map(state => (
                      <option key={state} value={state} />
                    ))}
                  </datalist>
                </div>
              </div>
              <div className="form-group">
                <label>Address *</label>
                <input
                  type="text"
                  value={formData.location.address}
                  onChange={(e) => setFormData({
                    ...formData,
                    location: { ...formData.location, address: e.target.value }
                  })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Area *</label>
                <input
                  type="text"
                  value={formData.location.area}
                  onChange={(e) => setFormData({
                    ...formData,
                    location: { ...formData.location, area: e.target.value }
                  })}
                  placeholder="e.g. Sector 62, Koramangala, Andheri West"
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Price (₹) *</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Accommodation For *</label>
                  <select
                    value={formData.accommodationFor}
                    onChange={(e) => setFormData({ ...formData, accommodationFor: e.target.value })}
                    required
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="both">Both</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Description *</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows="4"
                  required
                />
              </div>

              <div className="form-group">
                <label>Images</label>
                {Array.isArray(formData.images) && formData.images.length > 0 && (
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '10px' }}>
                    {formData.images.map((img, idx) => (
                      <div key={`${img.url || idx}-${idx}`} style={{ position: 'relative' }}>
                        <img
                          src={getImageUrl(img.thumbnail || img.url, idx)}
                          alt={img.alt || 'Property image'}
                          style={{ width: '90px', height: '70px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #e5e7eb' }}
                          onError={(e) => { e.currentTarget.style.display = 'none'; }}
                        />
                        <button
                          type="button"
                          onClick={() => removeExistingImage(idx)}
                          title="Remove image"
                          style={{
                            position: 'absolute',
                            top: '-8px',
                            right: '-8px',
                            width: '22px',
                            height: '22px',
                            borderRadius: '50%',
                            border: 'none',
                            background: '#ef4444',
                            color: '#fff',
                            cursor: 'pointer'
                          }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {imagePreviews.length > 0 && (
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '10px' }}>
                    {imagePreviews.map((src, idx) => (
                      <img
                        key={`${src}-${idx}`}
                        src={src}
                        alt="New upload preview"
                        style={{ width: '90px', height: '70px', objectFit: 'cover', borderRadius: '6px', border: '1px dashed #9ca3af' }}
                      />
                    ))}
                    <button type="button" className="btn-admin-secondary" onClick={clearNewImages}>
                      Clear new images
                    </button>
                  </div>
                )}

                <input type="file" accept="image/*" multiple onChange={handleSelectImages} />
                <small style={{ display: 'block', marginTop: '6px', color: '#6b7280' }}>
                  You can select up to 10 images. Images will be uploaded and stored in MongoDB as URLs.
                </small>
              </div>
              <div className="form-row short-stay-admin-section">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.shortStayEnabled}
                    onChange={(e) => setFormData({ ...formData, shortStayEnabled: e.target.checked })}
                  />
                  Enable Short Stay (hourly / daily)
                </label>
              </div>
              {formData.shortStayEnabled && (
                <div className="form-row form-row-short-stay">
                  <div className="form-group">
                    <label>Hourly rate (₹)</label>
                    <input
                      type="number"
                      min="1"
                      value={formData.shortStayConfig?.hourlyRate ?? 50}
                      onChange={(e) => setFormData({
                        ...formData,
                        shortStayConfig: { ...formData.shortStayConfig, hourlyRate: Number(e.target.value) || 50 }
                      })}
                    />
                  </div>
                  <div className="form-group">
                    <label>One-day rate (₹)</label>
                    <input
                      type="number"
                      min="1"
                      value={formData.shortStayConfig?.oneDayRate ?? 600}
                      onChange={(e) => setFormData({
                        ...formData,
                        shortStayConfig: { ...formData.shortStayConfig, oneDayRate: Number(e.target.value) || 600 }
                      })}
                    />
                  </div>
                </div>
              )}
              <div className="form-row">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  />
                  Active
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                  />
                  Featured
                </label>
              </div>
              <div className="admin-form-actions">
                <button type="button" className="btn-admin-secondary" onClick={() => { setShowForm(false); resetForm(); }}>
                  Cancel
                </button>
                <button type="submit" className="btn-admin-primary">
                  {editingProperty ? 'Update' : 'Create'} Property
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="admin-filters">
        <input
          type="text"
          placeholder="Search properties..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="admin-search-input"
        />
        <select
          value={filters.propertyType}
          onChange={(e) => setFilters({ ...filters, propertyType: e.target.value })}
          className="admin-filter-select"
        >
          <option value="">All Types</option>
          {propertyTypesCatalog.length === 0 ? (
            <>
              <option value="pg">PG</option>
              <option value="hostel">Hostel</option>
              <option value="corporate_pg">Corporate PG</option>
              <option value="studio">Studio</option>
            </>
          ) : (
            propertyTypesCatalog.map((t) => (
              <option key={t._id || t.value} value={t.value}>
                {t.label}
              </option>
            ))
          )}
        </select>
        <select
          value={filters.city}
          onChange={(e) => setFilters({ ...filters, city: e.target.value })}
          className="admin-filter-select"
        >
          <option value="">All Cities</option>
          {availableLocations.cities.map(city => (
            <option key={city} value={city}>{city}</option>
          ))}
        </select>
        <select
          value={filters.isActive}
          onChange={(e) => setFilters({ ...filters, isActive: e.target.value })}
          className="admin-filter-select"
        >
          <option value="">All Status</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </div>

      {loading ? (
        <div className="admin-loading">Loading properties...</div>
      ) : properties.length === 0 ? (
        <div className="admin-empty">No properties found</div>
      ) : (
        <div className="admin-properties-grid">
          {properties.map(property => (
            <div key={property._id || property.id || property.propertyId} className="admin-property-card">
              <div className="property-card-header">
                <h3>{property.title}</h3>
                <span className={`property-badge ${property.isActive ? 'active' : 'inactive'}`}>
                  {property.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="property-card-body">
                <p className="property-type">{formatPropertyTypeLabel(property.propertyType)}</p>
                <p className="property-location">
                  <i className="fas fa-map-marker-alt"></i>{' '}
                  {[property.location?.address, property.location?.city, property.location?.state, property.location?.pincode].filter(Boolean).join(', ') || 'No location'}
                </p>
                <p className="property-price">₹{property.price || property.priceRange?.min || 'N/A'}/month</p>
              </div>
              <div className="property-card-actions">
                <button className="btn-admin-edit" onClick={() => handleEdit(property)}>
                  <i className="fas fa-edit"></i> Edit
                </button>
                <button className="btn-admin-delete" onClick={() => {
                  // Prefer real Mongo _id, but fall back safely
                  const rawId = property._id || property.id || property.propertyId;
                  if (!rawId) {
                    alert('Error: Property ID not found');
                    console.error('Property missing ID:', property);
                    return;
                  }
                  const id = String(rawId);
                  const isMongoId = /^[0-9a-fA-F]{24}$/.test(id);
                  if (!isMongoId) {
                    alert('This property is not stored in MongoDB with a valid ID, so it cannot be deleted from here.');
                    console.error('Invalid MongoDB ID for delete:', id, 'Property:', property);
                    return;
                  }
                  handleDelete(id);
                }}>
                  <i className="fas fa-trash"></i> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminProperties;
