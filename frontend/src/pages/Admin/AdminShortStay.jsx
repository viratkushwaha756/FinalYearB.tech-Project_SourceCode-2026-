import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import './AdminShortStay.css';

const AdminShortStay = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 0 });

  const [properties, setProperties] = useState([]);
  const [chartPropertyId, setChartPropertyId] = useState('');
  const [chartDate, setChartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [chartData, setChartData] = useState(null);
  const [chartLoading, setChartLoading] = useState(false);

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const res = await api.get('/admin/properties?limit=200');
        setProperties(res.data.data || []);
      } catch (e) {
        console.error('Error fetching properties for chart', e);
      }
    };
    fetchProperties();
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

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append('page', pagination.page);
      params.append('limit', pagination.limit);
      if (statusFilter) params.append('status', statusFilter);
      const res = await api.get(`/admin/short-stay/bookings?${params}`);
      setBookings(res.data.data || []);
      if (res.data.pagination) {
        setPagination(prev => ({ ...prev, ...res.data.pagination }));
      }
    } catch (error) {
      console.error('Error fetching short-stay bookings:', error);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [pagination.page, statusFilter]);

  const handleCheckout = async (id) => {
    if (!window.confirm('Mark this booking as vacated? The room will show as available on the Short Stay page.')) return;
    try {
      await api.put(`/admin/short-stay/bookings/${id}/checkout`);
      fetchBookings();
    } catch (error) {
      alert(error.response?.data?.message || 'Error marking checkout');
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this short-stay booking? The room will show as available.')) return;
    try {
      await api.put(`/admin/short-stay/bookings/${id}/cancel`);
      fetchBookings();
    } catch (error) {
      alert(error.response?.data?.message || 'Error cancelling booking');
    }
  };

  const formatDate = (d) => (d ? new Date(d).toLocaleString() : '—');
  const propertyTitle = (b) => (b.property && (b.property.title || b.property.name)) || (typeof b.property === 'string' ? `Property #${b.property}` : '—');
  const customerName = (b) => b.contactInfo?.name || b.user?.name || '—';
  const customerContact = (b) => [b.contactInfo?.email || b.user?.email, b.contactInfo?.phone || b.user?.phone].filter(Boolean).join(' • ') || '—';

  return (
    <div className="admin-short-stay">
      <div className="admin-page-header">
        <div>
          <h1>Short Stay Bookings</h1>
          <p>Manage short-stay bookings. Use &quot;Checkout&quot; when a customer vacates the room so it shows as available on the home page. Price, location, images and property type are managed under <strong>Properties</strong>.</p>
        </div>
      </div>

      {/* Room availability chart – same as home page (green = available, red = occupied) */}
      <div className="admin-availability-chart-section">
        <h2>Room availability chart</h2>
        <p className="admin-chart-desc">Select a property and date to see the same availability view as on the home page. You can update price, location, images and property type in <strong>Properties</strong>.</p>
        <div className="admin-chart-controls">
          <select
            value={chartPropertyId}
            onChange={(e) => setChartPropertyId(e.target.value)}
            className="admin-short-stay-select"
          >
            <option value="">Select property</option>
            {properties.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title} {p.location?.city ? `(${p.location.city})` : ''}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={chartDate}
            onChange={(e) => setChartDate(e.target.value)}
            className="admin-chart-date"
          />
          <button type="button" className="short-stay-btn short-stay-btn-checkout" onClick={fetchChart} disabled={chartLoading}>
            {chartLoading ? 'Loading…' : 'Show chart'}
          </button>
        </div>
        {chartLoading && <div className="admin-loading">Loading availability…</div>}
        {!chartLoading && chartData && chartData.slots?.length > 0 && (
          <div className="admin-short-stay-chart-wrap">
            <p className="admin-short-stay-chart-title">Room availability on {chartDate}</p>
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
      </div>

      <div className="admin-short-stay-filters">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="admin-short-stay-select"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Vacated / Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <div className="admin-loading">Loading short-stay bookings...</div>
      ) : bookings.length === 0 ? (
        <div className="admin-empty">No short-stay bookings found.</div>
      ) : (
        <>
          <div className="admin-short-stay-table-wrap">
            <table className="admin-short-stay-table">
              <thead>
                <tr>
                  <th>Ref</th>
                  <th>Customer</th>
                  <th>Property</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b._id}>
                    <td><strong>{b.bookingReference || '—'}</strong></td>
                    <td>
                      <div className="short-stay-cell-customer">
                        <div>{customerName(b)}</div>
                        <div className="short-stay-cell-muted">{customerContact(b)}</div>
                      </div>
                    </td>
                    <td>
                      <div className="short-stay-cell-property">
                        <div>{propertyTitle(b)}</div>
                        {b.property?.location?.city && (
                          <div className="short-stay-cell-muted">{b.property.location.city}{b.property.location.state ? `, ${b.property.location.state}` : ''}</div>
                        )}
                      </div>
                    </td>
                    <td>{formatDate(b.shortStay?.from)}</td>
                    <td>{formatDate(b.shortStay?.to)}</td>
                    <td><strong>₹{b.totalAmount ?? '—'}</strong></td>
                    <td>
                      <span className={`short-stay-badge short-stay-badge-${b.status || 'pending'}`}>
                        {b.status === 'completed' && 'Vacated'}
                        {b.status === 'confirmed' && 'Confirmed'}
                        {b.status === 'pending' && 'Pending'}
                        {b.status === 'cancelled' && 'Cancelled'}
                        {!['pending', 'confirmed', 'completed', 'cancelled'].includes(b.status) && (b.status || '—')}
                      </span>
                    </td>
                    <td>
                      <div className="short-stay-actions">
                        {b.status !== 'completed' && b.status !== 'cancelled' && (
                          <button
                            type="button"
                            className="short-stay-btn short-stay-btn-checkout"
                            onClick={() => handleCheckout(b._id)}
                            title="Customer has vacated – room will show available"
                          >
                            <i className="fas fa-door-open"></i> Checkout
                          </button>
                        )}
                        {b.status !== 'cancelled' && (
                          <button
                            type="button"
                            className="short-stay-btn short-stay-btn-cancel"
                            onClick={() => handleCancel(b._id)}
                            title="Cancel booking"
                          >
                            <i className="fas fa-times"></i> Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagination.pages > 1 && (
            <div className="admin-short-stay-pagination">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
              >
                Previous
              </button>
              <span>Page {pagination.page} of {pagination.pages} ({pagination.total} total)</span>
              <button
                type="button"
                disabled={pagination.page >= pagination.pages}
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminShortStay;
