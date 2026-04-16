import React, { useContext, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import api from '../../utils/api';
import { AuthContext } from '../../context/AuthContext';
import LoginModal from '../../components/LoginModal/LoginModal';
import { getBedroomImage } from '../../utils/imageUtils';
import './ShortStayBooking.css';

function getImageUrl(imagePath, fallbackIndex = 0) {
  if (!imagePath) return getBedroomImage(fallbackIndex);
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) return imagePath;
  if (imagePath.startsWith('/uploads')) return imagePath;
  if (imagePath.startsWith('/images')) return imagePath;
  return `/uploads/${imagePath}`;
}

const ShortStayBooking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, userType } = useContext(AuthContext);

  const searchParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const initialFrom = searchParams.get('from') || '';
  const initialTo = searchParams.get('to') || '';

  const [property, setProperty] = useState(location.state?.property || null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);

  const [form, setForm] = useState({
    from: initialFrom,
    to: initialTo,
    guests: 1,
    remarks: ''
  });

  const [checking, setChecking] = useState(false);
  const [pricing, setPricing] = useState(null);
  const [availability, setAvailability] = useState(null);
  const [chartLoading, setChartLoading] = useState(false);
  const [availabilityChart, setAvailabilityChart] = useState(null);

  const [bookingLoading, setBookingLoading] = useState(false);
  const [createdBooking, setCreatedBooking] = useState(null);

  useEffect(() => {
    // If property wasn't passed from Home, try to fetch from backend.
    // (This will work for real MongoDB ObjectIds; hardcoded ids won't exist in DB.)
    const tryFetch = async () => {
      if (property) return;
      try {
        const res = await api.get(`/properties/${id}`);
        setProperty(res.data?.data || null);
      } catch (e) {
        setProperty(null);
      }
    };
    tryFetch();
  }, [id, property]);

  useEffect(() => {
    setSelectedImageIdx(0);
  }, [property?._id, property?.title]);

  const onFieldChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    setPricing(null);
    setAvailability(null);
    setAvailabilityChart(null);
    setCreatedBooking(null);
  };

  const handleCheck = async () => {
    if (!id) return;
    if (!form.from || !form.to) {
      alert('Please select start and end date & time for your short stay.');
      return;
    }

    try {
      setChecking(true);
      const [priceRes, availRes] = await Promise.all([
        api.post('/bookings/short-stay/price', { property: id, from: form.from, to: form.to }),
        api.post('/bookings/short-stay/check-availability', { property: id, from: form.from, to: form.to })
      ]);

      setPricing(priceRes.data?.data || null);
      setAvailability(availRes.data?.data || null);

      const startDate = form.from ? form.from.slice(0, 10) : null;
      if (startDate) {
        setChartLoading(true);
        try {
          const chartRes = await api.get('/bookings/short-stay/availability-by-date', {
            params: { propertyId: id, date: startDate }
          });
          setAvailabilityChart(chartRes.data?.data || null);
        } catch (chartErr) {
          console.error('Chart data error:', chartErr);
          setAvailabilityChart(null);
        } finally {
          setChartLoading(false);
        }
      }
    } catch (error) {
      console.error('Short-stay check error:', error);
      alert(error.response?.data?.message || 'Unable to check price and availability. Please try again.');
    } finally {
      setChecking(false);
    }
  };

  const handleBook = async () => {
    if (!form.from || !form.to) {
      alert('Please select start and end date & time first.');
      return;
    }

    if (!user || userType !== 'user') {
      setShowLoginModal(true);
      return;
    }

    try {
      setBookingLoading(true);
      setCreatedBooking(null);
      const payload = {
        property: id,
        room: '',
        from: form.from,
        to: form.to,
        guests: parseInt(form.guests, 10) || 1,
        contactInfo: {
          name: user?.name || '',
          email: user?.email || '',
          phone: user?.phone || ''
        },
        remarks: form.remarks || '',
        propertyData: property || null
      };

      const res = await api.post('/bookings/short-stay', payload);
      if (res.data?.success) {
        setCreatedBooking(res.data?.data || null);
      } else {
        alert(res.data?.message || 'Unable to create booking.');
      }
    } catch (error) {
      console.error('Short-stay booking error:', error);
      alert(error.response?.data?.message || 'Unable to create short-stay booking. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  const images = Array.isArray(property?.images) ? property.images : [];
  const mainImageUrl =
    images[selectedImageIdx]?.url
      ? getImageUrl(images[selectedImageIdx].url, selectedImageIdx)
      : images[0]?.url
      ? getImageUrl(images[0].url, 0)
      : getBedroomImage(0);

  return (
    <div className="short-stay-page">
      <div className="short-stay-page-hero">
        <div className="container">
          <h1>Short Stay Booking</h1>
          <p>Check price, availability and occupancy for your selected date.</p>
        </div>
      </div>

      <div className="container short-stay-container">
        <div className="short-stay-grid">
          <div className="short-stay-card">
            <div className="short-stay-property">
              <div className="short-stay-gallery">
                <img
                  className="short-stay-image"
                  src={mainImageUrl}
                  alt={property?.title || 'Property'}
                  onError={(e) => (e.target.src = getBedroomImage(0))}
                />
                {images.length > 1 && (
                  <div className="short-stay-thumbs">
                    {images.map((img, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className={`thumb-btn ${idx === selectedImageIdx ? 'active' : ''}`}
                        onClick={() => setSelectedImageIdx(idx)}
                        title={`Image ${idx + 1}`}
                      >
                        <img
                          src={getImageUrl(img.url, idx)}
                          alt={`Thumb ${idx + 1}`}
                          onError={(e) => (e.target.src = getBedroomImage(idx))}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="short-stay-property-info">
                <h2>{property?.title || 'Selected Property'}</h2>
                <div className="short-stay-meta">
                  <div>
                    <strong>City:</strong> {property?.location?.city || '—'}
                  </div>
                  <div>
                    <strong>Address:</strong> {property?.location?.address || '—'}
                  </div>
                  <div>
                    <strong>Type:</strong> {property?.propertyType || property?.propertyType?.toUpperCase() || '—'}
                  </div>
                </div>
                {!property && (
                  <div className="short-stay-warning">
                    This property is not in MongoDB (hardcoded listing). Short-stay check/booking will still work.
                  </div>
                )}
              </div>
            </div>

            <div className="short-stay-form">
              <div className="short-stay-row">
                <div className="short-stay-field">
                  <label>Start Date &amp; Time</label>
                  <input type="datetime-local" name="from" value={form.from} onChange={onFieldChange} />
                </div>
                <div className="short-stay-field">
                  <label>End Date &amp; Time</label>
                  <input type="datetime-local" name="to" value={form.to} onChange={onFieldChange} />
                </div>
              </div>

              <div className="short-stay-row">
                <div className="short-stay-field">
                  <label>Guests</label>
                  <input type="number" min="1" name="guests" value={form.guests} onChange={onFieldChange} />
                </div>
                <div className="short-stay-field">
                  <label>Remarks (optional)</label>
                  <input type="text" name="remarks" value={form.remarks} onChange={onFieldChange} />
                </div>
              </div>

              <div className="short-stay-actions">
                <button type="button" className="btn-check" onClick={handleCheck} disabled={checking}>
                  {checking ? 'Checking…' : 'Check Price & Availability'}
                </button>
                <button type="button" className="btn-book" onClick={handleBook} disabled={bookingLoading}>
                  {bookingLoading ? 'Booking…' : 'Book Short Stay'}
                </button>
              </div>

              {pricing && (
                <div className="short-stay-result">
                  <div className="result-item">
                    <strong>Duration:</strong> {pricing.hours.toFixed(1)} hours
                  </div>
                  <div className="result-item">
                    <strong>Estimated Rent:</strong> ₹{pricing.amount}
                  </div>
                  {availability && (
                    <div className="result-item">
                      <strong>Status:</strong>{' '}
                      <span className={`status-pill ${availability.status}`}>
                        {availability.status === 'available' && 'Available'}
                        {availability.status === 'limited' && 'Limited'}
                        {availability.status === 'full' && 'Full'}
                        {!['available', 'limited', 'full'].includes(availability.status) && availability.status}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {chartLoading && (
                <div className="short-stay-chart-wrap">
                  <p className="short-stay-chart-title">Loading availability…</p>
                </div>
              )}

              {!chartLoading && availabilityChart?.slots?.length > 0 && (
                <div className="short-stay-chart-wrap">
                  <p className="short-stay-chart-title">
                    Room availability on {form.from ? form.from.slice(0, 10) : 'selected date'}
                  </p>
                  <div className="short-stay-chart-legend">
                    <span className="short-stay-legend-item available">Available</span>
                    <span className="short-stay-legend-item occupied">Occupied</span>
                  </div>
                  <div className="short-stay-chart-bars">
                    {availabilityChart.slots.map((slot, idx) => {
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
                          <span className="short-stay-chart-counts">
                            {slot.available}/{slot.capacity}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {createdBooking && (
                <div className="short-stay-success">
                  <div className="success-header">
                    <h3>Booking Created</h3>
                    <p>Use the QR code below to verify/confirm.</p>
                  </div>
                  <div className="success-grid">
                    <div className="success-qr">
                      {createdBooking.qrCode?.data ? (
                        <img
                          className="qr-img"
                          src={createdBooking.qrCode.data}
                          alt="Booking QR"
                        />
                      ) : (
                        <div className="qr-missing">QR not available</div>
                      )}
                    </div>
                    <div className="success-details">
                      <div className="detail-row">
                        <strong>Booking Ref:</strong> {createdBooking.bookingReference || '—'}
                      </div>
                      <div className="detail-row">
                        <strong>From:</strong> {createdBooking.shortStay?.from ? new Date(createdBooking.shortStay.from).toLocaleString() : form.from}
                      </div>
                      <div className="detail-row">
                        <strong>To:</strong> {createdBooking.shortStay?.to ? new Date(createdBooking.shortStay.to).toLocaleString() : form.to}
                      </div>
                      <div className="detail-row">
                        <strong>Guests:</strong> {createdBooking.guests || form.guests}
                      </div>
                      <div className="detail-row">
                        <strong>Total:</strong> ₹{createdBooking.totalAmount ?? pricing?.amount ?? '—'}
                      </div>
                      <div className="success-actions">
                        <button type="button" className="btn-secondary" onClick={() => navigate('/user/bookings')}>
                          View My Bookings
                        </button>
                        <button type="button" className="btn-secondary" onClick={() => navigate('/')}>
                          Back to Home
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onLoginSuccess={() => setShowLoginModal(false)}
      />
    </div>
  );
};

export default ShortStayBooking;

