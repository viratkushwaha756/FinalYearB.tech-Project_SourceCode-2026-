import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { useNavigate } from 'react-router-dom';
import './ContactRequests.css';

const ContactRequests = () => {
  const [requests, setRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();

  const filters = [
    { id: 'all', label: 'All Requests', count: 0 },
    { id: 'pending', label: 'Pending', count: 0 },
    { id: 'viewed', label: 'Viewed', count: 0 },
    { id: 'responded', label: 'Responded', count: 0 },
    { id: 'closed', label: 'Closed', count: 0 }
  ];

  useEffect(() => {
    fetchRequests();
  }, []);

  useEffect(() => {
    if (requests.length > 0) {
      if (activeFilter === 'all') {
        setFilteredRequests(requests);
      } else {
        setFilteredRequests(requests.filter(req => req.status === activeFilter));
      }
    }
  }, [requests, activeFilter]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const res = await api.get('/users/contact-requests');
      setRequests(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (error) {
      console.error('Error fetching contact requests:', error);
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterClick = (filterId) => {
    setActiveFilter(filterId);
  };

  const handleViewDetails = (request) => {
    setSelectedRequest(request);
    setShowModal(true);
  };

  const handleStatusUpdate = async (requestId, newStatus) => {
    try {
      await api.put(`/users/contact-requests/${requestId}`, { status: newStatus });
      fetchRequests();
      setShowModal(false);
      setSelectedRequest(null);
    } catch (error) {
      console.error('Error updating status:', error);
      alert(error.response?.data?.message || 'Failed to update status.');
    }
  };

  const handleContactOwner = (ownerId) => {
    navigate('/contact-us', { state: { fromContactRequest: true } });
  };

  const handleViewProperty = (propertyId) => {
    navigate(`/property/${propertyId}`);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#c44f4f';
      case 'viewed': return '#2c6b9e';
      case 'responded': return '#2c7a5a';
      case 'closed': return '#5c6b7a';
      default: return '#4d6979';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'pending': return 'Pending';
      case 'viewed': return 'Viewed';
      case 'responded': return 'Responded';
      case 'closed': return 'Closed';
      default: return status;
    }
  };

  const getFilterCount = (filterId) => {
    if (filterId === 'all') return requests.length;
    return requests.filter(req => req.status === filterId).length;
  };

  const LoadingSkeleton = () => (
    <div className="requests-loading">
      {[1, 2, 3, 4].map((item) => (
        <div key={item} className="skeleton-card">
          <div className="skeleton-header"></div>
          <div className="skeleton-body">
            <div className="skeleton-line large"></div>
            <div className="skeleton-line medium"></div>
            <div className="skeleton-line small"></div>
          </div>
          <div className="skeleton-footer"></div>
        </div>
      ))}
    </div>
  );

  const EmptyState = () => (
    <div className="empty-state">
      <div className="empty-icon">📋</div>
      <h3>No Contact Requests</h3>
      <p>You haven't sent any contact requests to property owners.</p>
      <button
        className="btn btn-primary"
        onClick={() => navigate('/properties')}
      >
        Browse Properties
      </button>
    </div>
  );

  return (
    <div className="contact-requests-page">
      {/* Hero Section */}
      <div className="requests-hero">
        <div className="container">
          <h1>Contact Requests</h1>
          <p className="hero-subtitle">Track all your property enquiries and communications</p>
        </div>
      </div>

      <div className="container">
        <div className="requests-container">
          {/* Stats Overview */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-number">{requests.length}</div>
              <div className="stat-label">Total Requests</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{requests.filter(r => r.status === 'pending').length}</div>
              <div className="stat-label">Pending</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{requests.filter(r => r.status === 'viewed').length}</div>
              <div className="stat-label">Viewed</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{requests.filter(r => r.status === 'responded').length}</div>
              <div className="stat-label">Responded</div>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="filters-section">
            <div className="filters-tabs">
              {filters.map((filter) => (
                <button
                  key={filter.id}
                  className={`filter-tab ${activeFilter === filter.id ? 'active' : ''}`}
                  onClick={() => handleFilterClick(filter.id)}
                >
                  <span className="filter-label">{filter.label}</span>
                  {getFilterCount(filter.id) > 0 && (
                    <span className="filter-count">{getFilterCount(filter.id)}</span>
                  )}
                </button>
              ))}
            </div>
            <button
              className="refresh-btn"
              onClick={fetchRequests}
              disabled={loading}
            >
              <span className="refresh-icon">↻</span>
              Refresh
            </button>
          </div>

          {/* Requests List */}
          <div className="requests-content">
            {loading ? (
              <LoadingSkeleton />
            ) : filteredRequests.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="requests-grid">
                {filteredRequests.map((request) => (
                  <div key={request._id} className="request-card">
                    <div className="request-header">
                      <div className="request-status">
                        <span
                          className="status-badge"
                          style={{
                            backgroundColor: getStatusColor(request.status) + '12',
                            color: getStatusColor(request.status),
                            border: `1px solid ${getStatusColor(request.status)}30`
                          }}
                        >
                          {getStatusLabel(request.status)}
                        </span>
                      </div>
                      <div className="request-date">
                        {formatDate(request.createdAt)}
                      </div>
                    </div>

                    <div className="request-body">
                      <h4 className="property-title">
                        {request.property?.title || 'Property Not Found'}
                      </h4>
                      
                      <div className="owner-info">
                        <div className="owner-initials">
                          {request.owner?.name?.charAt(0) || 'O'}
                        </div>
                        <div className="owner-details">
                          <div className="owner-name">
                            {request.owner?.name || 'Property Owner'}
                          </div>
                          <div className="owner-contact">
                            {request.owner?.email || 'Email not available'}
                          </div>
                        </div>
                      </div>

                      {request.message && (
                        <div className="request-message">
                          <p>"{request.message}"</p>
                        </div>
                      )}

                      <div className="property-meta">
                        <span className="meta-item">
                          <span className="meta-icon">🏷️</span>
                          {request.property?.propertyType || 'N/A'}
                        </span>
                        <span className="meta-item">
                          <span className="meta-icon">💰</span>
                          {request.property?.price ? `₹${request.property.price}/mo` : 'Price N/A'}
                        </span>
                        <span className="meta-item">
                          <span className="meta-icon">📍</span>
                          {request.property?.location || 'Location N/A'}
                        </span>
                      </div>
                    </div>

                    <div className="request-footer">
                      <div className="action-group">
                        <button
                          className="action-btn"
                          onClick={() => handleViewDetails(request)}
                        >
                          View Details
                        </button>
                        {request.status === 'pending' && (
                          <button
                            className="action-btn primary"
                            onClick={() => handleStatusUpdate(request._id, 'viewed')}
                          >
                            Mark Viewed
                          </button>
                        )}
                        {request.status === 'viewed' && (
                          <button
                            className="action-btn primary"
                            onClick={() => handleContactOwner(request.owner?._id)}
                          >
                            Send Response
                          </button>
                        )}
                        <button
                          className="action-btn outline"
                          onClick={() => handleViewProperty(request.property?._id)}
                        >
                          View Property
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tips Section */}
          {!loading && requests.length > 0 && (
            <div className="tips-card">
              <div className="tips-header">
                <span className="tips-icon">💡</span>
                <h4>Tips for Better Responses</h4>
              </div>
              <ul className="tips-list">
                <li>Be specific about your requirements when contacting owners</li>
                <li>Include your preferred move-in date and budget</li>
                <li>Follow up if you don't hear back within 2-3 days</li>
                <li>Keep your contact information updated</li>
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Request Details Modal */}
      {showModal && selectedRequest && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Request Details</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                ✕
              </button>
            </div>
            <div className="modal-body">
              <div className="modal-section">
                <h4>Property Information</h4>
                <div className="detail-grid">
                  <div className="detail-row">
                    <span className="detail-label">Property:</span>
                    <span className="detail-value">{selectedRequest.property?.title || 'N/A'}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Type:</span>
                    <span className="detail-value">{selectedRequest.property?.propertyType || 'N/A'}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Location:</span>
                    <span className="detail-value">{selectedRequest.property?.location || 'N/A'}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Price:</span>
                    <span className="detail-value">
                      {selectedRequest.property?.price ? `₹${selectedRequest.property.price}/month` : 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="modal-section">
                <h4>Owner Information</h4>
                <div className="detail-grid">
                  <div className="detail-row">
                    <span className="detail-label">Name:</span>
                    <span className="detail-value">{selectedRequest.owner?.name || 'N/A'}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Email:</span>
                    <span className="detail-value">{selectedRequest.owner?.email || 'N/A'}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Phone:</span>
                    <span className="detail-value">{selectedRequest.owner?.phone || 'N/A'}</span>
                  </div>
                </div>
              </div>

              <div className="modal-section">
                <h4>Request Details</h4>
                <div className="detail-grid">
                  <div className="detail-row">
                    <span className="detail-label">Status:</span>
                    <span 
                      className="status-badge"
                      style={{
                        backgroundColor: getStatusColor(selectedRequest.status) + '12',
                        color: getStatusColor(selectedRequest.status),
                        border: `1px solid ${getStatusColor(selectedRequest.status)}30`,
                        display: 'inline-block',
                        padding: '4px 12px'
                      }}
                    >
                      {getStatusLabel(selectedRequest.status)}
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Sent On:</span>
                    <span className="detail-value">{formatDate(selectedRequest.createdAt)}</span>
                  </div>
                  {selectedRequest.message && (
                    <div className="detail-row full-width">
                      <span className="detail-label">Message:</span>
                      <div className="message-content">
                        {selectedRequest.message}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => setShowModal(false)}
              >
                Close
              </button>
              <button
                className="btn btn-outline"
                onClick={() => {
                  handleViewProperty(selectedRequest.property?._id);
                  setShowModal(false);
                }}
              >
                View Property
              </button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  handleContactOwner(selectedRequest.owner?._id);
                  setShowModal(false);
                }}
              >
                Contact Owner
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContactRequests;