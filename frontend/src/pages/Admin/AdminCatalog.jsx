/**
 * Admin catalog: Property Types, Locations, Pricing (for Short Stay Management only).
 * Scoped under .admin-catalog to avoid CSS overlap with other admin pages.
 */
import React, { useState, useEffect, useRef } from 'react';
import api from '../../utils/api';
import { getImageUrl } from '../../utils/imageUtils';
import './AdminCatalog.css';

const AdminCatalog = () => {
  const [activeTab, setActiveTab] = useState('property-types');
  const [sitePricing, setSitePricing] = useState({ defaultShortStayHourlyRate: 50, defaultShortStayOneDayRate: 600 });
  const [pricingLoading, setPricingLoading] = useState(false);
  const [pricingSaving, setPricingSaving] = useState(false);
  const [propertyTypes, setPropertyTypes] = useState([]);
  const [propertyTypesLoading, setPropertyTypesLoading] = useState(true);
  const [showPropertyTypeForm, setShowPropertyTypeForm] = useState(false);
  const [editingPropertyType, setEditingPropertyType] = useState(null);
  const [propertyTypeForm, setPropertyTypeForm] = useState({
    value: '', label: '', description: '', icon: 'fa-building', displayOrder: 0, isActive: true, image: ''
  });
  const [propertyTypeImageUploading, setPropertyTypeImageUploading] = useState(false);
  const propertyTypeImageInputRef = useRef(null);
  const [locations, setLocations] = useState([]);
  const [locationsLoading, setLocationsLoading] = useState(true);
  const [showLocationForm, setShowLocationForm] = useState(false);
  const [editingLocation, setEditingLocation] = useState(null);
  const [locationForm, setLocationForm] = useState({
    city: '', state: '', stateCode: '', displayOrder: 0, isActive: true
  });

  useEffect(() => {
    if (activeTab === 'property-types') fetchPropertyTypes();
    else if (activeTab === 'locations') fetchLocations();
    else if (activeTab === 'pricing') fetchSitePricing();
  }, [activeTab]);

  const fetchSitePricing = async () => {
    try {
      setPricingLoading(true);
      const res = await api.get('/settings/site');
      if (res.data?.success && res.data?.data) {
        setSitePricing({
          defaultShortStayHourlyRate: res.data.data.defaultShortStayHourlyRate ?? 50,
          defaultShortStayOneDayRate: res.data.data.defaultShortStayOneDayRate ?? 600
        });
      }
    } catch (e) { console.error(e); } finally { setPricingLoading(false); }
  };

  const handleSitePricingSubmit = async (e) => {
    e.preventDefault();
    try {
      setPricingSaving(true);
      await api.put('/settings/site', sitePricing);
      alert('Default Short Stay pricing updated.');
    } catch (e) { alert(e.response?.data?.message || 'Error saving'); } finally { setPricingSaving(false); }
  };

  const fetchPropertyTypes = async () => {
    try {
      setPropertyTypesLoading(true);
      const res = await api.get('/settings/property-types/all');
      if (res.data?.success) setPropertyTypes(res.data.data || []);
    } catch (e) { alert('Error loading property types'); } finally { setPropertyTypesLoading(false); }
  };

  const handlePropertyTypeImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) {
      alert('Please select an image file (JPG, PNG, etc.).');
      return;
    }
    setPropertyTypeImageUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const path = res.data?.file?.path;
      if (path) setPropertyTypeForm(prev => ({ ...prev, image: path }));
    } catch (err) {
      alert(err.response?.data?.message || 'Image upload failed.');
    } finally {
      setPropertyTypeImageUploading(false);
      if (propertyTypeImageInputRef.current) propertyTypeImageInputRef.current.value = '';
    }
  };

  const handlePropertyTypeSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...propertyTypeForm };
      if (editingPropertyType) await api.put(`/settings/property-types/${editingPropertyType._id}`, payload);
      else await api.post('/settings/property-types', payload);
      setShowPropertyTypeForm(false);
      setEditingPropertyType(null);
      setPropertyTypeForm({ value: '', label: '', description: '', icon: 'fa-building', displayOrder: 0, isActive: true, image: '' });
      fetchPropertyTypes();
    } catch (err) {
      const msg = err.response?.data?.message || 'Error saving';
      alert(msg);
    }
  };

  const handlePropertyTypeEdit = (t) => {
    setEditingPropertyType(t);
    setPropertyTypeForm({
      value: t.value, label: t.label, description: t.description || '', icon: t.icon || 'fa-building',
      displayOrder: t.displayOrder || 0, isActive: t.isActive !== undefined ? t.isActive : true,
      image: t.image || ''
    });
    setShowPropertyTypeForm(true);
  };

  const handlePropertyTypeDelete = async (id) => {
    if (!window.confirm('Delete this property type?')) return;
    try {
      await api.delete(`/settings/property-types/${id}`);
      fetchPropertyTypes();
    } catch (e) { alert('Error deleting'); }
  };

  const fetchLocations = async () => {
    try {
      setLocationsLoading(true);
      const res = await api.get('/settings/locations/all');
      if (res.data?.success) setLocations(res.data.data || []);
    } catch (e) { alert('Error loading locations'); } finally { setLocationsLoading(false); }
  };

  const handleLocationSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingLocation) await api.put(`/settings/locations/${editingLocation._id}`, locationForm);
      else await api.post('/settings/locations', locationForm);
      setShowLocationForm(false);
      setEditingLocation(null);
      setLocationForm({ city: '', state: '', stateCode: '', displayOrder: 0, isActive: true });
      fetchLocations();
    } catch (err) { alert(err.response?.data?.message || 'Error saving'); }
  };

  const handleLocationEdit = (loc) => {
    setEditingLocation(loc);
    setLocationForm({
      city: loc.city?.charAt(0).toUpperCase() + loc.city?.slice(1) || '',
      state: loc.state?.charAt(0).toUpperCase() + loc.state?.slice(1) || '',
      stateCode: loc.stateCode || '', displayOrder: loc.displayOrder || 0,
      isActive: loc.isActive !== undefined ? loc.isActive : true
    });
    setShowLocationForm(true);
  };

  const handleLocationDelete = async (id) => {
    if (!window.confirm('Delete this location?')) return;
    try {
      await api.delete(`/settings/locations/${id}`);
      fetchLocations();
    } catch (e) { alert('Error deleting'); }
  };

  return (
    <div className="admin-catalog">
      <div className="admin-catalog-tabs">
        <button type="button" className={`admin-catalog-tab ${activeTab === 'property-types' ? 'active' : ''}`} onClick={() => setActiveTab('property-types')}>
          <i className="fas fa-building"></i> Property Types
        </button>
        <button type="button" className={`admin-catalog-tab ${activeTab === 'locations' ? 'active' : ''}`} onClick={() => setActiveTab('locations')}>
          <i className="fas fa-map-marker-alt"></i> Locations
        </button>
        <button type="button" className={`admin-catalog-tab ${activeTab === 'pricing' ? 'active' : ''}`} onClick={() => setActiveTab('pricing')}>
          <i className="fas fa-rupee-sign"></i> Pricing
        </button>
      </div>

      {activeTab === 'property-types' && (
        <div className="admin-catalog-content">
          <div className="admin-catalog-header">
            <h2>Property Types</h2>
            <button type="button" className="admin-catalog-btn admin-catalog-btn-green" onClick={() => { setEditingPropertyType(null); setPropertyTypeForm({ value: '', label: '', description: '', icon: 'fa-building', displayOrder: 0, isActive: true, image: '' }); setShowPropertyTypeForm(true); }}>
              <i className="fas fa-plus"></i> Add
            </button>
          </div>
          {showPropertyTypeForm && (
            <div className="admin-catalog-modal">
              <div className="admin-catalog-modal-inner">
                <div className="admin-catalog-modal-head">
                  <h3>{editingPropertyType ? 'Edit Property Type' : 'Add Property Type'}</h3>
                  <button type="button" className="admin-catalog-modal-close" onClick={() => { setShowPropertyTypeForm(false); setEditingPropertyType(null); }}><i className="fas fa-times"></i></button>
                </div>
                <form onSubmit={handlePropertyTypeSubmit} className="admin-catalog-form">
                  <div className="admin-catalog-form-group">
                    <label>Value (ID) *</label>
                    <input type="text" value={propertyTypeForm.value} onChange={(e) => setPropertyTypeForm({ ...propertyTypeForm, value: e.target.value.toLowerCase() })} placeholder="e.g. pg, hostel, hostel_girls" required disabled={!!editingPropertyType} />
                    <span className="admin-catalog-field-hint">Must be unique. Use e.g. hostel_girls if &quot;hostel&quot; exists. To add many property listings (with location, pricing), use <strong>Properties</strong> in the sidebar.</span>
                  </div>
                  <div className="admin-catalog-form-group">
                    <label>Label *</label>
                    <input type="text" value={propertyTypeForm.label} onChange={(e) => setPropertyTypeForm({ ...propertyTypeForm, label: e.target.value })} placeholder="e.g. PG, Hostel" required />
                  </div>
                  <div className="admin-catalog-form-group">
                    <label>Description</label>
                    <textarea value={propertyTypeForm.description} onChange={(e) => setPropertyTypeForm({ ...propertyTypeForm, description: e.target.value })} rows={2} />
                  </div>
                  <div className="admin-catalog-form-row">
                    <div className="admin-catalog-form-group">
                      <label>Icon</label>
                      <input type="text" value={propertyTypeForm.icon} onChange={(e) => setPropertyTypeForm({ ...propertyTypeForm, icon: e.target.value })} placeholder="fa-building" />
                    </div>
                    <div className="admin-catalog-form-group">
                      <label>Order</label>
                      <input type="number" value={propertyTypeForm.displayOrder} onChange={(e) => setPropertyTypeForm({ ...propertyTypeForm, displayOrder: parseInt(e.target.value) || 0 })} />
                    </div>
                  </div>
                  <div className="admin-catalog-form-group">
                    <label>Image (optional)</label>
                    <input
                      ref={propertyTypeImageInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePropertyTypeImageChange}
                      disabled={propertyTypeImageUploading}
                      className="admin-catalog-file-input"
                    />
                    {propertyTypeImageUploading && <span className="admin-catalog-upload-status">Uploading…</span>}
                    {propertyTypeForm.image && (
                      <div className="admin-catalog-image-preview">
                        <img src={getImageUrl(propertyTypeForm.image)} alt="Preview" />
                        <button type="button" className="admin-catalog-btn admin-catalog-btn-sm admin-catalog-btn-gray" onClick={() => setPropertyTypeForm(prev => ({ ...prev, image: '' }))}>Remove image</button>
                      </div>
                    )}
                  </div>
                  <label className="admin-catalog-checkbox"><input type="checkbox" checked={propertyTypeForm.isActive} onChange={(e) => setPropertyTypeForm({ ...propertyTypeForm, isActive: e.target.checked })} /> Active</label>
                  <div className="admin-catalog-form-actions">
                    <button type="button" className="admin-catalog-btn admin-catalog-btn-gray" onClick={() => { setShowPropertyTypeForm(false); setEditingPropertyType(null); }}>Cancel</button>
                    <button type="submit" className="admin-catalog-btn admin-catalog-btn-green">{editingPropertyType ? 'Update' : 'Create'}</button>
                  </div>
                </form>
              </div>
            </div>
          )}
          {propertyTypesLoading ? <div className="admin-catalog-loading">Loading...</div> : propertyTypes.length === 0 ? <div className="admin-catalog-empty">No property types. Add one.</div> : (
            <div className="admin-catalog-list">
              {propertyTypes.map((t) => (
                <div key={t._id} className="admin-catalog-item">
                  <div className="admin-catalog-item-body">
                    {t.image ? (
                      <img src={getImageUrl(t.image)} alt={t.label} className="admin-catalog-item-img" />
                    ) : (
                      <i className={`fas ${t.icon || 'fa-building'}`}></i>
                    )}
                    <div>
                      <h3>{t.label}</h3>
                      <p className="admin-catalog-item-value">Value: <code>{t.value}</code></p>
                    </div>
                    <span className={`admin-catalog-badge ${t.isActive ? 'active' : 'inactive'}`}>{t.isActive ? 'Active' : 'Inactive'}</span>
                  </div>
                  <div className="admin-catalog-item-actions">
                    <button type="button" className="admin-catalog-btn admin-catalog-btn-green admin-catalog-btn-sm" onClick={() => handlePropertyTypeEdit(t)}><i className="fas fa-edit"></i> Edit</button>
                    <button type="button" className="admin-catalog-btn admin-catalog-btn-red admin-catalog-btn-sm" onClick={() => handlePropertyTypeDelete(t._id)}><i className="fas fa-trash"></i> Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'locations' && (
        <div className="admin-catalog-content">
          <div className="admin-catalog-header">
            <h2>Locations</h2>
            <button type="button" className="admin-catalog-btn admin-catalog-btn-green" onClick={() => { setEditingLocation(null); setLocationForm({ city: '', state: '', stateCode: '', displayOrder: 0, isActive: true }); setShowLocationForm(true); }}>
              <i className="fas fa-plus"></i> Add
            </button>
          </div>
          {showLocationForm && (
            <div className="admin-catalog-modal">
              <div className="admin-catalog-modal-inner">
                <div className="admin-catalog-modal-head">
                  <h3>{editingLocation ? 'Edit Location' : 'Add Location'}</h3>
                  <button type="button" className="admin-catalog-modal-close" onClick={() => { setShowLocationForm(false); setEditingLocation(null); }}><i className="fas fa-times"></i></button>
                </div>
                <form onSubmit={handleLocationSubmit} className="admin-catalog-form">
                  <div className="admin-catalog-form-row">
                    <div className="admin-catalog-form-group"><label>City *</label><input type="text" value={locationForm.city} onChange={(e) => setLocationForm({ ...locationForm, city: e.target.value })} required /></div>
                    <div className="admin-catalog-form-group"><label>State *</label><input type="text" value={locationForm.state} onChange={(e) => setLocationForm({ ...locationForm, state: e.target.value })} required /></div>
                  </div>
                  <div className="admin-catalog-form-row">
                    <div className="admin-catalog-form-group"><label>State Code</label><input type="text" value={locationForm.stateCode} onChange={(e) => setLocationForm({ ...locationForm, stateCode: e.target.value.toUpperCase() })} maxLength={2} /></div>
                    <div className="admin-catalog-form-group"><label>Order</label><input type="number" value={locationForm.displayOrder} onChange={(e) => setLocationForm({ ...locationForm, displayOrder: parseInt(e.target.value) || 0 })} /></div>
                  </div>
                  <label className="admin-catalog-checkbox"><input type="checkbox" checked={locationForm.isActive} onChange={(e) => setLocationForm({ ...locationForm, isActive: e.target.checked })} /> Active</label>
                  <div className="admin-catalog-form-actions">
                    <button type="button" className="admin-catalog-btn admin-catalog-btn-gray" onClick={() => { setShowLocationForm(false); setEditingLocation(null); }}>Cancel</button>
                    <button type="submit" className="admin-catalog-btn admin-catalog-btn-green">{editingLocation ? 'Update' : 'Create'}</button>
                  </div>
                </form>
              </div>
            </div>
          )}
          {locationsLoading ? <div className="admin-catalog-loading">Loading...</div> : locations.length === 0 ? <div className="admin-catalog-empty">No locations. Add one.</div> : (
            <div className="admin-catalog-list">
              {locations.map((loc) => (
                <div key={loc._id} className="admin-catalog-item">
                  <div className="admin-catalog-item-body">
                    <i className="fas fa-map-marker-alt"></i>
                    <div>
                      <h3>{loc.city?.charAt(0).toUpperCase() + loc.city?.slice(1)}, {loc.state?.charAt(0).toUpperCase() + loc.state?.slice(1)}</h3>
                      {loc.stateCode && <p className="admin-catalog-item-value"><code>{loc.stateCode}</code></p>}
                    </div>
                    <span className={`admin-catalog-badge ${loc.isActive ? 'active' : 'inactive'}`}>{loc.isActive ? 'Active' : 'Inactive'}</span>
                  </div>
                  <div className="admin-catalog-item-actions">
                    <button type="button" className="admin-catalog-btn admin-catalog-btn-green admin-catalog-btn-sm" onClick={() => handleLocationEdit(loc)}><i className="fas fa-edit"></i> Edit</button>
                    <button type="button" className="admin-catalog-btn admin-catalog-btn-red admin-catalog-btn-sm" onClick={() => handleLocationDelete(loc._id)}><i className="fas fa-trash"></i> Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'pricing' && (
        <div className="admin-catalog-content">
          <h2>Default Short Stay Pricing</h2>
          <p className="admin-catalog-desc">Used when a property has no own pricing. Set per-property in <strong>Properties</strong>.</p>
          {pricingLoading ? <div className="admin-catalog-loading">Loading...</div> : (
            <form onSubmit={handleSitePricingSubmit} className="admin-catalog-form admin-catalog-pricing-form">
              <div className="admin-catalog-form-row">
                <div className="admin-catalog-form-group"><label>Hourly (₹)</label><input type="number" min={0} value={sitePricing.defaultShortStayHourlyRate} onChange={(e) => setSitePricing({ ...sitePricing, defaultShortStayHourlyRate: Number(e.target.value) || 0 })} /></div>
                <div className="admin-catalog-form-group"><label>One day (₹)</label><input type="number" min={0} value={sitePricing.defaultShortStayOneDayRate} onChange={(e) => setSitePricing({ ...sitePricing, defaultShortStayOneDayRate: Number(e.target.value) || 0 })} /></div>
              </div>
              <div className="admin-catalog-form-actions">
                <button type="submit" className="admin-catalog-btn admin-catalog-btn-green" disabled={pricingSaving}>{pricingSaving ? 'Saving...' : 'Save'}</button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminCatalog;
