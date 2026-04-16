import React, { useState, useEffect, useContext, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../utils/api';
import PropertyCard from '../../components/PropertyCard/PropertyCard.jsx';
import './FavoriteProperties.css';

const FILTERS = [
  { id: 'all', label: 'All', type: null },
  { id: 'pg', label: 'PG', type: 'pg' },
  { id: 'hostel', label: 'Hostel', type: 'hostel' },
  { id: 'corporate_pg', label: 'Corporate PG', type: 'corporate_pg' },
  { id: 'studio', label: 'Studio', type: 'studio' },
  { id: 'apartment', label: 'Apartment', type: 'apartment' }
];

const FavoriteProperties = () => {
  const { user, fetchUser } = useContext(AuthContext);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      const res = await api.get('/users/favorites');
      setProperties(res.data.data || []);
    } catch (error) {
      console.error('Error fetching favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFavoriteToggle = () => {
    fetchFavorites();
    fetchUser();
  };

  const stats = useMemo(() => {
    const total = properties.length;
    const byType = properties.reduce(
      (acc, p) => {
        const t = p.propertyType || 'other';
        acc[t] = (acc[t] || 0) + 1;
        return acc;
      },
      {}
    );
    return { total, byType };
  }, [properties]);

  const filteredProperties = useMemo(() => {
    if (activeFilter === 'all') return properties;
    const filterDef = FILTERS.find(f => f.id === activeFilter);
    if (!filterDef || !filterDef.type) return properties;
    return properties.filter(p => p.propertyType === filterDef.type);
  }, [properties, activeFilter]);

  if (loading) {
    return (
      <div className="favorites-page">
        <div className="favorites-hero">
          <div className="container">
            <h1>Favorite Properties</h1>
          </div>
        </div>
        <div className="container">
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading your saved properties...</p>
          </div>
        </div>
      </div>
    );
  }

  const hasFavorites = properties.length > 0;

  return (
    <div className="favorites-page">
      {/* Hero Section */}
      <div className="favorites-hero">
        <div className="container">
          <h1>Favorite Properties</h1>
          <p className="hero-subtitle">Your personally saved properties, all in one place</p>
        </div>
      </div>

      <div className="container">
        {hasFavorites ? (
          <>
            {/* Summary & Filters */}
            <div className="favorites-header">
              <div className="summary-info">
                <h2>
                  {stats.total} {stats.total === 1 ? 'Property' : 'Properties'} Saved
                </h2>
                <div className="type-breakdown">
                  <span className="breakdown-item">
                    PG: <strong>{stats.byType.pg || 0}</strong>
                  </span>
                  <span className="breakdown-item">
                    Hostel: <strong>{stats.byType.hostel || 0}</strong>
                  </span>
                  <span className="breakdown-item">
                    Corporate PG: <strong>{stats.byType.corporate_pg || 0}</strong>
                  </span>
                  <span className="breakdown-item">
                    Studio: <strong>{stats.byType.studio || 0}</strong>
                  </span>
                  <span className="breakdown-item">
                    Apartment: <strong>{stats.byType.apartment || 0}</strong>
                  </span>
                </div>
              </div>
              
              <div className="filter-tabs">
                {FILTERS.map(filter => (
                  <button
                    key={filter.id}
                    className={`filter-tab ${activeFilter === filter.id ? 'active' : ''}`}
                    onClick={() => setActiveFilter(filter.id)}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Properties Grid */}
            {filteredProperties.length > 0 ? (
              <div className="properties-grid">
                {filteredProperties.map((property, index) => (
                  <PropertyCard
                    key={property._id || index}
                    property={property}
                    index={index}
                    onFavoriteToggle={handleFavoriteToggle}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-filter-state">
                <div className="empty-icon">📋</div>
                <h3>No properties match this filter</h3>
                <p>Try selecting a different property type or clear the filter.</p>
                <button
                  className="btn btn-outline"
                  onClick={() => setActiveFilter('all')}
                >
                  View All Properties
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">♡</div>
            <h2>No Favorite Properties Yet</h2>
            <p>
              Save properties you like by clicking the heart icon. You can quickly compare them here
              and book whenever you are ready.
            </p>
            <Link to="/properties" className="btn btn-primary">
              Browse Properties
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default FavoriteProperties;