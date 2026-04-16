import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import api from '../../utils/api';
import './AdminBookings.css';

const AdminBookings = () => {
  const { user, userType } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (user && (userType === 'admin' || user?.role === 'admin')) {
      fetchBookings();
    }
  }, [user, userType, filter]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await api.get('/bookings/admin/all');
      let filteredBookings = Array.isArray(res.data?.data) ? res.data.data : [];

      if (filter !== 'all') {
        filteredBookings = filteredBookings.filter(booking => booking.status === filter);
      }

      setBookings(filteredBookings);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setBookings([]);
      alert('Error fetching bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      await api.put(`/bookings/${bookingId}`, { status: newStatus });
      fetchBookings();
    } catch (error) {
      console.error('Error updating booking status:', error);
      alert('Error updating booking status');
    }
  };

  const handleDeleteBooking = async (bookingId) => {
    if (!window.confirm('Delete this booking? This cannot be undone.')) return;
    try {
      await api.delete(`/bookings/${bookingId}`);
      fetchBookings();
    } catch (error) {
      console.error('Error deleting booking:', error);
      alert(error.response?.data?.message || 'Error deleting booking');
    }
  };

  const formatPropertyTypeLabel = (value) => {
    const map = {
      pg: 'PG',
      hostel: 'Hostel',
      corporate_pg: 'Corporate PG',
      studio: 'Studio',
      apartment: 'Apartment',
      house: 'House'
    };
    if (!value) return '';
    const key = String(value).toLowerCase();
    return map[key] || String(value).replace(/_/g, ' ').toUpperCase();
  };

  const downloadReceipt = async (bookingId, bookingReference) => {
    try {
      const response = await api.get(`/bookings/${bookingId}/receipt`, {
        responseType: 'blob'
      });

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Booking_${bookingReference}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading receipt:', error);
      alert('Error downloading receipt');
    }
  };

  if (!user || (userType !== 'admin' && user?.role !== 'admin')) {
    return (
      <div className="admin-bookings-page">
        <div className="container mt-5">
          <div className="text-center">
            <h2>Access Denied</h2>
            <p>You need admin privileges to access this page.</p>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="admin-bookings-page">
        <div className="container mt-5">
          <div className="text-center">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-bookings-page">
      <div className="page-title">
        <div className="container">
          <h1>Admin - All Bookings</h1>
        </div>
      </div>

      <div className="container mt-4">
        <div className="admin-header">
          <div className="filter-section">
            <label>Filter by Status:</label>
            <select
              className="form-control filter-select"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All Bookings</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div className="bookings-count">
            <strong>Total Bookings: {bookings.length}</strong>
          </div>
        </div>

        {bookings.length === 0 ? (
          <div className="text-center mt-5">
            <p>No bookings found.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-striped admin-bookings-table">
              <thead>
                <tr>
                  <th>Booking Ref</th>
                  <th>Customer</th>
                  <th>Property</th>
                  <th>Check-in</th>
                  <th>Check-out</th>
                  <th>Guests</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Confirmed</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking._id}>
                    <td>
                      <strong>{booking.bookingReference}</strong>
                    </td>
                    <td>
                      <div>
                        <div><strong>{booking.contactInfo?.name || booking.user?.name}</strong></div>
                        <div className="text-muted small">
                          {booking.contactInfo?.email || booking.user?.email}
                        </div>
                        <div className="text-muted small">
                          {booking.contactInfo?.phone || booking.user?.phone}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div>
                        <strong>{booking.property?.title || booking.property?.name || (typeof booking.property === 'string' ? `Property #${booking.property}` : '—')}</strong>
                        <div className="text-muted small">
                          {formatPropertyTypeLabel(booking.property?.propertyType)}
                        </div>
                        <div className="text-muted small">
                          {[booking.property?.location?.city, booking.property?.location?.state].filter(Boolean).join(', ')}
                        </div>
                      </div>
                    </td>
                    <td>{new Date(booking.checkIn).toLocaleDateString()}</td>
                    <td>{new Date(booking.checkOut).toLocaleDateString()}</td>
                    <td>{booking.guests}</td>
                    <td><strong>₹{booking.totalAmount}</strong></td>
                    <td>
                      <select
                        className={`form-control status-select status-${booking.status}`}
                        value={booking.status}
                        onChange={(e) => handleStatusChange(booking._id, e.target.value)}
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="completed">Completed</option>
                      </select>
                    </td>
                    <td>
                      {booking.isConfirmed ? (
                        <span className="badge badge-success">
                          <i className="fas fa-check"></i> Yes
                        </span>
                      ) : (
                        <span className="badge badge-warning">No</span>
                      )}
                    </td>
                    <td>
                      <div className="action-buttons">
                        {booking.isConfirmed && (
                          <button
                            className="btn btn-sm btn-info"
                            onClick={() => downloadReceipt(booking._id, booking.bookingReference)}
                            title="Download Receipt"
                          >
                            <i className="fas fa-download"></i>
                          </button>
                        )}
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDeleteBooking(booking._id)}
                          title="Delete Booking"
                          style={{ marginLeft: '8px' }}
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminBookings;

