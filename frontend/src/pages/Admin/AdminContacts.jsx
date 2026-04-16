import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import './AdminContacts.css';

const AdminContacts = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '' });

  useEffect(() => {
    fetchContacts();
  }, [filters]);

  const fetchContacts = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      const res = await api.get(`/admin/contacts?${params}`);
      setContacts(res.data.data || []);
    } catch (error) {
      console.error('Error fetching contacts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.put(`/admin/contacts/${id}`, { status: newStatus });
      fetchContacts();
    } catch (error) {
      alert('Error updating status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this contact submission?')) return;
    try {
      await api.delete(`/admin/contacts/${id}`);
      fetchContacts();
    } catch (error) {
      alert('Error deleting contact');
    }
  };

  return (
    <div className="admin-contacts">
      <div className="admin-page-header">
        <div>
          <h1>Contact Submissions</h1>
          <p>Manage contact form submissions</p>
        </div>
      </div>
      <div className="admin-filters">
        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          className="admin-filter-select"
        >
          <option value="">All Status</option>
          <option value="new">New</option>
          <option value="read">Read</option>
          <option value="replied">Replied</option>
          <option value="archived">Archived</option>
        </select>
      </div>
      {loading ? (
        <div className="admin-loading">Loading...</div>
      ) : contacts.length === 0 ? (
        <div className="admin-empty">No contact submissions</div>
      ) : (
        <div className="admin-contacts-list">
          {contacts.map(contact => (
            <div key={contact._id} className="admin-contact-card">
              <div className="contact-card-header">
                <div>
                  <h3>{contact.name}</h3>
                  <p>{contact.email} {contact.phone && `• ${contact.phone}`}</p>
                </div>
                <select
                  value={contact.status}
                  onChange={(e) => handleStatusChange(contact._id, e.target.value)}
                  className="status-select"
                >
                  <option value="new">New</option>
                  <option value="read">Read</option>
                  <option value="replied">Replied</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div className="contact-card-body">
                <p className="contact-subject"><strong>Subject:</strong> {contact.subject || 'General enquiry'}</p>
                <p className="contact-message">{contact.message}</p>
                <p className="contact-date">
                  <i className="fas fa-clock"></i> {new Date(contact.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="contact-card-actions">
                <button className="btn-admin-delete" onClick={() => handleDelete(contact._id)}>
                  <i className="fas fa-trash"></i> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminContacts;
