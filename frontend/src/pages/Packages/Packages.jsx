import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext.jsx';
import api from '../../utils/api';
import PackageModal from '../../components/PackageModal/PackageModal.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import './Packages.css';

const Packages = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const { success, error } = useToast();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchPackages();
  }, []);

  const fetchPackages = async () => {
    try {
      const res = await api.get('/packages');
      setPackages(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (err) {
      console.error('Error fetching packages:', err);
      setPackages([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = (packageId) => {
    if (!user) {
      error('Please login to purchase a package');
      navigate('/login');
      return;
    }
    navigate(`/purchase-package/${packageId}`);
  };

  const handleViewPackages = () => {
    setShowModal(true);
  };

  if (loading) {
    return <div className="text-center">Loading...</div>;
  }

  return (
    <div className="packages-page">
      <div className="page-title">
        <div className="container">
          <h1>Premium Packages</h1>
          <button className="btn btn-success" onClick={handleViewPackages}>
            View Package Comparison
          </button>
        </div>
      </div>
      <div className="container mt-4">
        <div className="row">
          {packages.map((pkg) => (
            <div key={pkg._id} className="col-md-4 mb-4">
              <div className="package-box">
                <h3>{pkg.name}</h3>
                <div className="package-price">
                  {pkg.price === 0 ? 'Free' : `₹${pkg.price}`}
                </div>
                <ul className="package-features">
                  <li>
                    <i className={`fa ${pkg.features.contactViews > 0 ? 'fa-check' : 'fa-times'}`}></i>
                    {pkg.features.contactViews} Contact Views
                  </li>
                  <li>
                    <i className={`fa ${pkg.features.prioritySupport ? 'fa-check' : 'fa-times'}`}></i>
                    Priority Support
                  </li>
                  <li>
                    <i className={`fa ${pkg.features.dedicatedManager ? 'fa-check' : 'fa-times'}`}></i>
                    Dedicated Manager
                  </li>
                  <li>
                    <i className={`fa ${pkg.features.agreementSupport ? 'fa-check' : 'fa-times'}`}></i>
                    Agreement Support
                  </li>
                  <li>
                    <i className={`fa ${pkg.features.complementaryStay ? 'fa-check' : 'fa-times'}`}></i>
                    Complementary Stay
                  </li>
                  <li>
                    <i className={`fa ${pkg.features.refundGuarantee ? 'fa-check' : 'fa-times'}`}></i>
                    Refund Guarantee
                  </li>
                </ul>
                <button
                  className="btn btn-primary btn-block"
                  onClick={() => handlePurchase(pkg._id)}
                  disabled={!user}
                >
                  {pkg.price === 0 ? 'Get Started' : 'Buy Now'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
      <PackageModal isOpen={showModal} onClose={() => setShowModal(false)} packages={packages} />
    </div>
  );
};

export default Packages;


