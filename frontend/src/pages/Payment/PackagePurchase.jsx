import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { useToast } from '../../context/ToastContext.jsx';
import Loading from '../../components/Loading/Loading.jsx';
import './PackagePurchase.css';

const PackagePurchase = () => {
  const { packageId } = useParams();
  const navigate = useNavigate();
  const { success, error } = useToast();
  const [packageData, setPackageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchPackage();
  }, [packageId]);

  const fetchPackage = async () => {
    try {
      const response = await api.get(`/packages/${packageId}`);
      setPackageData(response.data);
    } catch (err) {
      error('Failed to load package details');
      navigate('/packages');
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async () => {
    setProcessing(true);
    try {
      await api.post('/packages/purchase', {
        packageId: packageId
      });
      success('Package purchased successfully!');
      navigate('/user/profile');
    } catch (err) {
      error(err.response?.data?.message || 'Failed to purchase package');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return <Loading />;
  }

  if (!packageData) {
    return <div className="package-purchase-error">Package not found</div>;
  }

  return (
    <div className="package-purchase">
      <div className="container">
        <h2>Purchase Package</h2>
        <div className="package-details">
          <h3>{packageData.name}</h3>
          <p className="package-price">₹{packageData.price}</p>
          <div className="package-features">
            <h4>Features:</h4>
            <ul>
              <li>Contact Owner Views: {packageData.contactViews || 'Unlimited'}</li>
              <li>Priority Support: {packageData.prioritySupport ? 'Yes' : 'No'}</li>
              <li>Refund Guarantee: {packageData.refundGuarantee ? 'Yes' : 'No'}</li>
            </ul>
          </div>
          <button
            className="btn btn-success purchase-btn"
            onClick={handlePurchase}
            disabled={processing}
          >
            {processing ? 'Processing...' : 'Purchase Now'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PackagePurchase;


