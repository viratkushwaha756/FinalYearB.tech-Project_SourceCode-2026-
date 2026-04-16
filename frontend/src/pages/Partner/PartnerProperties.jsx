import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import PropertyCard from '../../components/PropertyCard/PropertyCard.jsx';
import './Partner.css';

const PartnerProperties = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      const res = await api.get('/partners/properties');
      setProperties(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (error) {
      console.error('Error fetching properties:', error);
      setProperties([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center">Loading...</div>;
  }

  return (
    <div className="partner-properties-page">
      <div className="page-title">
        <div className="container">
          <h1>My Properties</h1>
        </div>
      </div>
      <div className="container mt-4">
        <div className="mb-3">
          <Link to="/partner/post-property" className="btn btn-primary">
            Post New Property
          </Link>
        </div>
        {properties.length === 0 ? (
          <div className="text-center">
            <p>No properties yet. <Link to="/partner/post-property">Post your first property</Link></p>
          </div>
        ) : (
          <div className="row">
            {properties.map((property, index) => (
              <div key={property._id} className="col-md-6 col-lg-4 mb-4">
                <PropertyCard property={property} index={index} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PartnerProperties;
