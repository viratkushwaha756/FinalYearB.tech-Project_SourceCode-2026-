import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import './PaymentModal.css';

const PaymentModal = ({ isOpen, onClose, bookingData, property, onPaymentSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [showQRCode, setShowQRCode] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    dob: '',
    gender: '',
    country: '',
    state: '',
    city: '',
    postalCode: '',
    purpose: '',
    confirmationDetails: ''
  });

  // QR code image from public/images folder
  const QR_CODE_IMAGE = '/images/qrcode.jpeg';
  const UPI_ID = 'your-upi-id@paytm'; // Update this with your real UPI ID if needed

  // Initialize form data when modal opens
  useEffect(() => {
    if (isOpen && bookingData) {
      const contact = bookingData.contactInfo || {};
      setFormData((prev) => ({
        ...prev,
        name: contact.name || '',
        email: contact.email || '',
        phone: contact.phone || '',
      }));
    }
    // Reset QR code view when modal closes
    if (!isOpen) {
      setShowQRCode(false);
    }
  }, [isOpen, bookingData]);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    const {
      name,
      email,
      phone,
      country,
      state,
      city,
      postalCode,
      purpose,
    } = formData;

    // Strict validation of required fields
    if (
      !name ||
      !email ||
      !phone ||
      !country ||
      !state ||
      !city ||
      !postalCode ||
      !purpose
    ) {
      alert('Please fill in all required fields.');
      return;
    }

    // Show QR code section after form submission
    setShowQRCode(true);
  };

  // Download receipt PDF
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
      // Don't show error alert here, just log it
    }
  };

  const handleVerifyPayment = async () => {
    if (!bookingData?._id) {
      alert('Booking ID not found');
      return;
    }

    try {
      setVerifying(true);
      
      // Call backend to verify payment
      const response = await api.post(`/bookings/${bookingData._id}/verify-payment`);
      
      if (response.data?.success) {
        // Show success message
        alert('✅ Payment verified successfully! Receipt is being downloaded...');
        
        // Automatically download receipt
        await downloadReceipt(bookingData._id, bookingData.bookingReference);
        
        // Call success callback
        if (onPaymentSuccess) {
          onPaymentSuccess(response.data.data);
        }
        
        // Close modal after a short delay
        setTimeout(() => {
          onClose();
        }, 500);
      } else {
        alert(response.data?.message || 'Failed to verify payment');
      }
    } catch (error) {
      console.error('Error verifying payment:', error);
      alert(error.response?.data?.message || 'Error verifying payment. Please try again.');
    } finally {
      setVerifying(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="payment-modal-overlay" onClick={onClose}>
      <div className="payment-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="payment-modal-header">
          <h2>Complete Payment</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="payment-modal-body">
          {!showQRCode ? (
            /* PAYMENT DETAILS FORM */
            <form onSubmit={handleFormSubmit}>
              <div className="payment-info">
                <div className="amount-display">
                  <span className="amount-label">Amount to Pay</span>
                  <span className="amount-value">₹{bookingData?.totalAmount?.toLocaleString('en-IN')}</span>
                </div>
                <div className="booking-ref">
                  Booking Reference: <strong>{bookingData?.bookingReference}</strong>
                </div>
              </div>

              <div className="payment-details-form">
                <h3>Payment Details</h3>

                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleFormChange}
                      className="payment-input"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleFormChange}
                      className="payment-input"
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Mobile Number *</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleFormChange}
                      className="payment-input"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Date of Birth (optional)</label>
                    <input
                      type="date"
                      name="dob"
                      value={formData.dob}
                      onChange={handleFormChange}
                      className="payment-input"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Gender (optional)</label>
                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={handleFormChange}
                      className="payment-input"
                    >
                      <option value="">Select</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                      <option value="prefer_not_say">Prefer not to say</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Country</label>
                    <input
                      type="text"
                      name="country"
                      value={formData.country}
                      onChange={handleFormChange}
                      className="payment-input"
                      placeholder="e.g. India"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>State</label>
                    <input
                      type="text"
                      name="state"
                      value={formData.state}
                      onChange={handleFormChange}
                      className="payment-input"
                    />
                  </div>
                  <div className="form-group">
                    <label>City</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleFormChange}
                      className="payment-input"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Postal / ZIP Code</label>
                    <input
                      type="text"
                      name="postalCode"
                      value={formData.postalCode}
                      onChange={handleFormChange}
                      className="payment-input"
                    />
                  </div>
                  <div className="form-group">
                    <label>Purpose of Payment</label>
                    <input
                      type="text"
                      name="purpose"
                      value={formData.purpose}
                      onChange={handleFormChange}
                      className="payment-input"
                      placeholder="e.g. PG booking advance"
                    />
                  </div>
                </div>

                <div className="form-group full-width">
                  <label>Payment Confirmation Details</label>
                  <textarea
                    name="confirmationDetails"
                    value={formData.confirmationDetails}
                    onChange={handleFormChange}
                    className="payment-textarea"
                    rows="3"
                    placeholder="Any additional notes related to this payment..."
                  />
                </div>
              </div>

              <div className="payment-actions">
                <button 
                  type="submit"
                  className="btn-verify-payment"
                  disabled={loading}
                >
                  {loading ? 'Submitting...' : 'Proceed to Payment'}
                </button>
                <button type="button" className="btn-cancel" onClick={onClose}>
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            /* QR CODE AND PAYMENT METHODS */
            <div>
              <div className="payment-info">
                <div className="amount-display">
                  <span className="amount-label">Amount to Pay</span>
                  <span className="amount-value">₹{bookingData?.totalAmount?.toLocaleString('en-IN')}</span>
                </div>
                <div className="booking-ref">
                  Booking Reference: <strong>{bookingData?.bookingReference}</strong>
                </div>
              </div>

              <div className="qr-code-section">
                <h3>Scan QR Code to Pay</h3>
                <div className="qr-code-container">
                  <img 
                    src={QR_CODE_IMAGE} 
                    alt="UPI QR Code" 
                    style={{ maxWidth: '250px', height: 'auto' }}
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'block';
                    }}
                  />
                  <div style={{ display: 'none', padding: '20px', color: '#666' }}>
                    QR Code image not found. Please update QR_CODE_IMAGE path in PaymentModal.jsx
                  </div>
                </div>
                <p className="qr-instructions">
                  Scan this QR code with any UPI app (GPay, PhonePe, Paytm, etc.) to complete payment using your bank account
                </p>
                
                {UPI_ID && (
                  <div className="upi-vpa">
                    <strong>Or send money directly to:</strong>
                    <div className="vpa-address">{UPI_ID}</div>
                  </div>
                )}
              </div>

              <div className="payment-apps">
                <p style={{ textAlign: 'center', marginBottom: '12px', fontSize: '14px', color: '#666' }}>
                  Supported Payment Apps:
                </p>
                <div className="app-icons">
                  <div className="app-icon">
                    <span>GPay</span>
                  </div>
                  <div className="app-icon">
                    <span>PhonePe</span>
                  </div>
                  <div className="app-icon">
                    <span>Paytm</span>
                  </div>
                  <div className="app-icon">
                    <span>BHIM</span>
                  </div>
                  <div className="app-icon">
                    <span>Others</span>
                  </div>
                </div>
              </div>

              <div className="payment-actions">
                <button 
                  type="button"
                  className="btn-verify-payment"
                  onClick={handleVerifyPayment}
                  disabled={verifying}
                >
                  {verifying ? 'Verifying Payment & Downloading Receipt...' : '✅ I have completed the payment - Verify & Download Receipt'}
                </button>
                <p style={{ textAlign: 'center', fontSize: '12px', color: '#666', marginTop: '10px' }}>
                  After making payment, click the button above to automatically verify and download your receipt
                </p>
                <button type="button" className="btn-cancel" onClick={() => setShowQRCode(false)}>
                  Back to Form
                </button>
                <button type="button" className="btn-cancel" onClick={onClose}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;

