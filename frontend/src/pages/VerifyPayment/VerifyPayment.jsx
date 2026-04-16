import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import './VerifyPayment.css';

const VerifyPayment = () => {
  const { token, ref } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('verifying'); // verifying, success, error
  const [message, setMessage] = useState('Verifying payment...');

  useEffect(() => {
    verifyPayment();
  }, [token, ref]);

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
    }
  };

  const verifyPayment = async () => {
    try {
      // Call backend to auto-verify payment
      const response = await api.get(`/bookings/verify-payment/${token}/${ref}`);

      if (response.data?.success) {
        setStatus('success');
        setMessage('✅ Payment verified successfully! Booking confirmed.');
        
        // Automatically download receipt
        if (response.data.data?.bookingId) {
          setTimeout(() => {
            downloadReceipt(response.data.data.bookingId, response.data.data.bookingReference);
          }, 1000);
        }

        // Redirect to bookings page after 3 seconds
        setTimeout(() => {
          navigate('/user/bookings');
        }, 3000);
      } else {
        setStatus('error');
        setMessage(response.data?.message || 'Payment verification failed.');
      }
    } catch (error) {
      console.error('Error verifying payment:', error);
      setStatus('error');
      setMessage(error.response?.data?.message || 'Error verifying payment. Please try again.');
    }
  };

  return (
    <div className="verify-payment-page">
      <div className="verify-payment-container">
        {status === 'verifying' && (
          <div className="verifying-state">
            <div className="spinner"></div>
            <h2>Verifying Payment...</h2>
            <p>Please wait while we verify your payment.</p>
          </div>
        )}

        {status === 'success' && (
          <div className="success-state">
            <div className="success-icon">✓</div>
            <h2>Payment Verified!</h2>
            <p>{message}</p>
            <p className="redirect-message">Redirecting to My Bookings...</p>
            <button 
              className="btn-primary" 
              onClick={() => navigate('/user/bookings')}
            >
              Go to My Bookings
            </button>
          </div>
        )}

        {status === 'error' && (
          <div className="error-state">
            <div className="error-icon">✗</div>
            <h2>Verification Failed</h2>
            <p>{message}</p>
            <button 
              className="btn-primary" 
              onClick={() => navigate('/user/bookings')}
            >
              Go to My Bookings
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyPayment;

