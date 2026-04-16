import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import './User.css';

const Bookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await api.get('/bookings');
      setBookings(res.data.data || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setBookings([]);
    } finally {
      setLoading(false);
    }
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
      alert(error.response?.data?.message || 'Error downloading receipt. Booking may not be confirmed yet.');
    }
  };

  const handleDelete = async (booking) => {
    if (!window.confirm(`Remove booking ${booking.bookingReference || booking._id}? This cannot be undone.`)) return;
    try {
      setDeletingId(booking._id);
      await api.delete(`/bookings/${booking._id}`);
      setBookings(prev => prev.filter(b => b._id !== booking._id));
    } catch (error) {
      console.error('Error deleting booking:', error);
      alert(error.response?.data?.message || 'Could not remove booking.');
    } finally {
      setDeletingId(null);
    }
  };

  const getPropertyTitle = (booking) => {
    if (booking.property && typeof booking.property === 'object' && booking.property.title) {
      return booking.property.title;
    }
    return '—';
  };

  if (loading) {
    return (
      <div className="bookings-page">
        <div className="bookings-hero">
          <div className="container">
            <h1>My Bookings</h1>
            <p>View and manage your bookings</p>
          </div>
        </div>
        <div className="container bookings-loading">
          <div className="bookings-spinner" />
          <p>Loading bookings…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bookings-page">
      <div className="bookings-hero">
        <div className="container">
          <h1>My Bookings</h1>
          <p>View and manage your bookings</p>
        </div>
      </div>
      <div className="container bookings-container">
        {bookings.length === 0 ? (
          <div className="bookings-empty">
            <p>No bookings yet.</p>
            <p className="bookings-empty-hint">Your bookings will appear here after you make a reservation.</p>
          </div>
        ) : (
          <div className="bookings-card">
            <div className="bookings-table-wrap">
              <table className="bookings-table">
                <thead>
                  <tr>
                    <th>Booking Ref</th>
                    <th>Property</th>
                    <th>Check In</th>
                    <th>Check Out</th>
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
                      <td><strong className="bookings-ref">{booking.bookingReference || 'N/A'}</strong></td>
                      <td>{getPropertyTitle(booking)}</td>
                      <td>{new Date(booking.checkIn).toLocaleDateString()}</td>
                      <td>{new Date(booking.checkOut).toLocaleDateString()}</td>
                      <td>{booking.guests || 1}</td>
                      <td className="bookings-amount">₹{booking.totalAmount}</td>
                      <td>
                        <span className={`bookings-badge bookings-badge--${booking.status === 'confirmed' ? 'success' : booking.status === 'pending' ? 'warning' : 'danger'}`}>
                          {booking.status}
                        </span>
                      </td>
                      <td>
                        {booking.isConfirmed ? (
                          <span className="bookings-badge bookings-badge--success"><i className="fas fa-check" /> Yes</span>
                        ) : (
                          <span className="bookings-badge bookings-badge--warning">No</span>
                        )}
                      </td>
                      <td>
                        <div className="bookings-actions">
                          {booking.isConfirmed && (
                            <button
                              type="button"
                              className="bookings-btn bookings-btn--primary"
                              onClick={() => downloadReceipt(booking._id, booking.bookingReference)}
                              title="Download Receipt"
                            >
                              <i className="fas fa-download" /> Receipt
                            </button>
                          )}
                          {!booking.isConfirmed && (
                            <span className="bookings-muted">Confirm to download</span>
                          )}
                          <button
                            type="button"
                            className="bookings-btn bookings-btn--danger"
                            onClick={() => handleDelete(booking)}
                            disabled={deletingId === booking._id}
                            title="Remove booking"
                          >
                            {deletingId === booking._id ? (
                              <i className="fas fa-spinner fa-spin" />
                            ) : (
                              <i className="fas fa-trash-alt" />
                            )}{' '}
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Bookings;

