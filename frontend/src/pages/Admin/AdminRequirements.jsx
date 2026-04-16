import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import './AdminRequirements.css';

const AdminRequirements = () => {
  const [requirements, setRequirements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequirements();
  }, []);

  const fetchRequirements = async () => {
    try {
      const res = await api.get('/admin/requirements');
      setRequirements(res.data.data || []);
    } catch (error) {
      console.error('Error fetching requirements:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this requirement?')) return;
    try {
      await api.delete(`/admin/requirements/${id}`);
      fetchRequirements();
    } catch (error) {
      alert('Error deleting requirement');
    }
  };

  const formatLocation = (loc) => {
    if (!loc) return '—';
    if (typeof loc === 'string') return loc;
    return [loc.area, loc.city, loc.state].filter(Boolean).join(', ') || '—';
  };

  const formatBudget = (b) => {
    if (!b) return 'Not specified';
    if (typeof b === 'number' || typeof b === 'string') return `₹${b}`;
    const min = b.min !== undefined && b.min !== null && b.min !== '' ? `₹${b.min}` : '';
    const max = b.max !== undefined && b.max !== null && b.max !== '' ? `₹${b.max}` : '';
    if (min && max) return `${min} - ${max}`;
    if (min) return min;
    if (max) return max;
    return 'Not specified';
  };

  return (
    <div className="admin-requirements">
      <div className="admin-page-header">
        <div>
          <h1>Requirements Management</h1>
          <p>View and manage property requirements</p>
        </div>
      </div>
      {loading ? (
        <div className="admin-loading">Loading...</div>
      ) : requirements.length === 0 ? (
        <div className="admin-empty">No requirements found</div>
      ) : (
        <div className="admin-requirements-list">
          {requirements.map(req => (
            <div key={req._id} className="admin-requirement-card">
              <div className="requirement-card-header">
                <div>
                  <h3>{req.user?.name || 'Anonymous'}</h3>
                  <p>{req.user?.email} {req.user?.phone && `• ${req.user.phone}`}</p>
                </div>
                <button className="btn-admin-delete" onClick={() => handleDelete(req._id)}>
                  <i className="fas fa-trash"></i> Delete
                </button>
              </div>
              <div className="requirement-card-body">
                <p><strong>Property Type:</strong> {req.propertyType}</p>
                <p><strong>Location:</strong> {formatLocation(req.location)}</p>
                <p><strong>Budget:</strong> {formatBudget(req.budget)}</p>
                {req.requirements && <p className="requirement-message">{req.requirements}</p>}
                <p className="requirement-date">
                  <i className="fas fa-clock"></i> {new Date(req.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminRequirements;
