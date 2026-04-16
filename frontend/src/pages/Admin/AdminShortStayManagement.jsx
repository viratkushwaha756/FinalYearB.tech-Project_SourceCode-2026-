/**
 * Short Stay Management – Property Types, Locations, Pricing + Room availability chart.
 * Chart shows the same view as on the home page so admin can see updates/deletions.
 */
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import AdminCatalog from './AdminCatalog';
import './AdminCatalog.css';
import './AdminShortStay.css';

const AdminShortStayManagement = () => {
  const [properties, setProperties] = useState([]);
  const [propertiesRefreshing, setPropertiesRefreshing] = useState(false);
  const [propertyTypesCatalog, setPropertyTypesCatalog] = useState([]);
  const [locationsCatalog, setLocationsCatalog] = useState([]);
  const [chartFilterType, setChartFilterType] = useState('');
  const [chartFilterLocation, setChartFilterLocation] = useState('');
  const [chartPropertyId, setChartPropertyId] = useState('');
  const [chartDate, setChartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [chartData, setChartData] = useState(null);
  const [chartLoading, setChartLoading] = useState(false);
  const [sitePricing, setSitePricing] = useState({ defaultShortStayHourlyRate: 50, defaultShortStayOneDayRate: 600 });

  const fetchCatalog = async () => {
    try {
      const [typesRes, locRes] = await Promise.all([
        api.get('/settings/property-types/all'),
        api.get('/settings/locations/all')
      ]);
      if (typesRes.data?.success && Array.isArray(typesRes.data.data)) {
        setPropertyTypesCatalog(typesRes.data.data);
      }
      if (locRes.data?.success && Array.isArray(locRes.data.data)) {
        setLocationsCatalog(locRes.data.data);
      }
    } catch (e) {
      console.error('Error fetching catalog for chart', e);
    }
  };

  const fetchProperties = async () => {
    setPropertiesRefreshing(true);
    try {
      await fetchCatalog();
      const res = await api.get('/admin/properties?limit=200');
      setProperties(res.data.data || []);
    } catch (e) {
      console.error('Error fetching properties for chart', e);
    } finally {
      setPropertiesRefreshing(false);
    }
  };

  const filteredProperties = properties.filter((p) => {
    if (chartFilterType && String(p.propertyType || '').toLowerCase() !== String(chartFilterType).toLowerCase()) return false;
    if (chartFilterLocation) {
      const city = (p.location?.city || '').trim().toLowerCase();
      const locCity = (chartFilterLocation || '').trim().toLowerCase();
      if (city !== locCity) return false;
    }
    return true;
  });

  // Show all properties if filters don't match, but mark them
  const displayProperties = filteredProperties.length > 0 || (!chartFilterType && !chartFilterLocation) 
    ? filteredProperties 
    : properties; // Fallback: show all when filters don't match

  useEffect(() => {
    fetchProperties();
  }, []);

  useEffect(() => {
    const loadSitePricing = async () => {
      try {
        const res = await api.get('/settings/site');
        if (res.data?.success && res.data?.data) {
          setSitePricing({
            defaultShortStayHourlyRate: res.data.data.defaultShortStayHourlyRate ?? 50,
            defaultShortStayOneDayRate: res.data.data.defaultShortStayOneDayRate ?? 600
          });
        }
      } catch (e) { /* ignore */ }
    };
    loadSitePricing();
  }, []);

  const fetchChart = async () => {
    if (!chartPropertyId || !chartDate) {
      alert('Please select a property and date.');
      return;
    }
    setChartLoading(true);
    setChartData(null);
    try {
      const res = await api.get('/bookings/short-stay/availability-by-date', {
        params: { propertyId: chartPropertyId, date: chartDate }
      });
      setChartData(res.data.data || null);
    } catch (e) {
      console.error('Error fetching availability chart', e);
      setChartData({ slots: [], capacity: 0 });
    } finally {
      setChartLoading(false);
    }
  };

  return (
    <div className="admin-short-stay-mgmt">
      <div className="admin-short-stay-mgmt-header">
        <div>
          <h1>Short Stay</h1>
          <p>Manage property types, locations, and default pricing. View room availability below. To manage bookings (checkout, cancel), use the link below.</p>
        </div>
        <Link to="/admin/short-stay" className="admin-short-stay-mgmt-bookings-link">
          <i className="fas fa-calendar-check"></i> Manage Short Stay Bookings
        </Link>
      </div>

      {/* Room availability chart – same as home page (green = available, red = occupied) */}
      <div className="admin-availability-chart-section">
        <h2>Room availability chart</h2>
        <p className="admin-chart-desc">Filter by property type and location, then select a property and date. Chart updates when you add or update locations and pricing below. Your checkout/cancel actions are reflected here and on the user home page.</p>
        <div className="admin-chart-controls">
          <select
            value={chartFilterType}
            onChange={(e) => { setChartFilterType(e.target.value); setChartPropertyId(''); }}
            className="admin-short-stay-select"
            title="Property type (e.g. hostel, PG)"
          >
            <option value="">All property types</option>
            {propertyTypesCatalog.map((t) => (
              <option key={t._id || t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
          <select
            value={chartFilterLocation}
            onChange={(e) => { setChartFilterLocation(e.target.value); setChartPropertyId(''); }}
            className="admin-short-stay-select"
            title="Location (e.g. Pune, Ahmedabad)"
          >
            <option value="">All locations</option>
            {locationsCatalog.map((loc) => {
              const city = (loc.city || '').trim();
              const state = (loc.state || '').trim();
              const label = state ? `${city}, ${state}` : city;
              const value = city;
              if (!value) return null;
              return <option key={loc._id || value} value={value}>{label}</option>;
            })}
          </select>
          <select
            value={chartPropertyId}
            onChange={(e) => setChartPropertyId(e.target.value)}
            className="admin-short-stay-select"
            title="Select property"
            style={{ minWidth: '250px' }}
          >
            <option value="">Select property ({displayProperties.length} available)</option>
            {displayProperties.length === 0 ? (
              <option value="" disabled>No properties found. Add properties in Properties page.</option>
            ) : (
              displayProperties.map((p) => {
                const matchesFilter = (!chartFilterType || String(p.propertyType || '').toLowerCase() === String(chartFilterType).toLowerCase()) &&
                  (!chartFilterLocation || (p.location?.city || '').trim().toLowerCase() === (chartFilterLocation || '').trim().toLowerCase());
                const label = `${p.title}${p.location?.city ? ` (${p.location.city})` : ''}${!matchesFilter && (chartFilterType || chartFilterLocation) ? ' [doesn\'t match filter]' : ''}`;
                return (
                  <option key={p._id} value={p._id} style={!matchesFilter && (chartFilterType || chartFilterLocation) ? { color: '#999' } : {}}>
                    {label}
                  </option>
                );
              })
            )}
          </select>
          <input
            type="date"
            value={chartDate}
            onChange={(e) => setChartDate(e.target.value)}
            className="admin-chart-date"
            title="Date"
          />
          <button type="button" className="short-stay-btn short-stay-btn-checkout" onClick={fetchChart} disabled={chartLoading}>
            {chartLoading ? 'Loading…' : 'Show chart'}
          </button>
          <button type="button" className="short-stay-btn admin-chart-refresh-btn" onClick={fetchProperties} disabled={propertiesRefreshing} title="Refresh list after adding properties, locations, or pricing">
            <i className="fas fa-sync-alt"></i> {propertiesRefreshing ? 'Refreshing…' : 'Refresh list'}
          </button>
        </div>
        {chartPropertyId && (() => {
          const selectedProp = properties.find(p => p._id === chartPropertyId);
          if (!selectedProp) return null;
          return (
            <div style={{ marginTop: 12, marginBottom: 12, padding: 12, background: '#f0f9ff', border: '1px solid #0ea5e9', borderRadius: '6px' }}>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '0.95rem', color: '#0c4a6e' }}>Selected Property Details:</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px', fontSize: '0.85rem' }}>
                <div><strong>Title:</strong> {selectedProp.title}</div>
                <div><strong>Type:</strong> {selectedProp.propertyType}</div>
                <div><strong>City:</strong> {selectedProp.location?.city || 'N/A'}</div>
                <div><strong>State:</strong> {selectedProp.location?.state || 'N/A'}</div>
                <div><strong>Area:</strong> {selectedProp.location?.area || 'N/A'}</div>
                <div><strong>Price:</strong> ₹{selectedProp.price || selectedProp.priceRange?.min || 'N/A'}/month</div>
                <div><strong>Short Stay:</strong> {selectedProp.shortStayEnabled ? 'Enabled' : 'Disabled'}</div>
                {selectedProp.shortStayEnabled && (
                  <>
                    <div><strong>Hourly Rate:</strong> ₹{selectedProp.shortStayConfig?.hourlyRate ?? sitePricing.defaultShortStayHourlyRate}/hr</div>
                    <div><strong>Daily Rate:</strong> ₹{selectedProp.shortStayConfig?.oneDayRate ?? sitePricing.defaultShortStayOneDayRate}/day</div>
                  </>
                )}
                <div><strong>Status:</strong> <span style={{ color: selectedProp.isActive ? '#047857' : '#b91c1c' }}>{selectedProp.isActive ? 'Active' : 'Inactive'}</span></div>
              </div>
              <div style={{ marginTop: 8 }}>
                <Link to={`/admin/properties?action=edit&id=${selectedProp._id}`} style={{ fontSize: '0.85rem', color: '#047857', fontWeight: 500 }}>
                  <i className="fas fa-edit"></i> Edit this property
                </Link>
              </div>
            </div>
          );
        })()}
        {chartLoading && <div className="admin-loading">Loading availability…</div>}
        {!chartLoading && chartData && chartData.slots?.length > 0 && (
          <div className="admin-short-stay-chart-wrap">
            <p className="admin-short-stay-chart-title">Room availability on {chartDate}</p>
            {chartPropertyId && (() => {
              const selectedProp = properties.find(p => p._id === chartPropertyId);
              const hourly = selectedProp?.shortStayConfig?.hourlyRate ?? sitePricing.defaultShortStayHourlyRate;
              const daily = selectedProp?.shortStayConfig?.oneDayRate ?? sitePricing.defaultShortStayOneDayRate;
              return (
                <p className="admin-short-stay-chart-pricing">
                  Short Stay pricing: ₹{hourly}/hour · ₹{daily}/day
                </p>
              );
            })()}
            <div className="admin-short-stay-chart-legend">
              <span className="admin-short-stay-legend-item available">Available</span>
              <span className="admin-short-stay-legend-item occupied">Occupied</span>
            </div>
            <div className="admin-short-stay-chart-bars">
              {chartData.slots.map((slot, idx) => {
                const cap = slot.capacity || 1;
                const availPct = (slot.available / cap) * 100;
                const occPct = (slot.occupied / cap) * 100;
                return (
                  <div key={idx} className="admin-short-stay-chart-row">
                    <span className="admin-short-stay-chart-label">{slot.label}</span>
                    <div className="admin-short-stay-chart-bar-track">
                      <div className="admin-short-stay-chart-bar available" style={{ width: `${availPct}%` }} title={`Available: ${slot.available}`} />
                      <div className="admin-short-stay-chart-bar occupied" style={{ width: `${occPct}%` }} title={`Occupied: ${slot.occupied}`} />
                    </div>
                    <span className="admin-short-stay-chart-counts">{slot.available}/{slot.capacity}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {!chartLoading && chartData && (!chartData.slots || chartData.slots.length === 0) && chartPropertyId && (
          <div className="admin-empty">No slot data for this property/date.</div>
        )}
        {filteredProperties.length === 0 && (chartFilterType || chartFilterLocation) && properties.length > 0 && (
          <div style={{ marginTop: 12, padding: 12, background: '#fff3cd', border: '1px solid #ffc107', borderRadius: '6px' }}>
            <p style={{ margin: '0 0 8px 0', fontSize: '0.9rem', color: '#856404' }}>
              <strong>No properties match the selected filters.</strong> Showing all {properties.length} properties below. You can:
            </p>
            <ul style={{ margin: '0 0 8px 0', paddingLeft: '20px', fontSize: '0.85rem', color: '#856404' }}>
              <li>Select a property from the dropdown (marked as "doesn't match filter") to view its chart</li>
              <li>Change filters to match existing properties</li>
              <li><Link to="/admin/properties?action=create" style={{ color: '#047857', fontWeight: 500 }}>Add a new property</Link> with type "{chartFilterType || 'any'}" in "{chartFilterLocation || 'any location'}"</li>
              <li>Click <strong>Refresh list</strong> after adding properties or locations</li>
            </ul>
          </div>
        )}
        {properties.length === 0 && (
          <div style={{ marginTop: 12, padding: 12, background: '#f8d7da', border: '1px solid #dc3545', borderRadius: '6px' }}>
            <p style={{ margin: '0 0 8px 0', fontSize: '0.9rem', color: '#721c24' }}>
              <strong>No properties found in database.</strong>
            </p>
            <p style={{ margin: 0, fontSize: '0.85rem', color: '#721c24' }}>
              <Link to="/admin/properties?action=create" style={{ color: '#047857', fontWeight: 500 }}>Add your first property</Link> to see availability charts.
            </p>
          </div>
        )}
      </div>

      <AdminCatalog />
    </div>
  );
};

export default AdminShortStayManagement;
