/**
 * Settings – admin/owner control: Logout, Add Admin (register), and related functionality.
 * All styles scoped under .admin-settings-page to avoid overlap with other pages.
 */
import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { AuthContext } from '../../context/AuthContext';
import './AdminSettings.css';

const AdminSettings = () => {
  const navigate = useNavigate();
  const { logout } = useContext(AuthContext);
  const [adminForm, setAdminForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [adminSubmitting, setAdminSubmitting] = useState(false);

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
      navigate('/admin/login');
    }
  };

  const handleAddAdminSubmit = async (e) => {
    e.preventDefault();
    if (!adminForm.name.trim() || !adminForm.email.trim() || !adminForm.password.trim()) {
      alert('Name, email and password are required.');
      return;
    }
    if (adminForm.password.length < 6) {
      alert('Password must be at least 6 characters.');
      return;
    }
    try {
      setAdminSubmitting(true);
      await api.post('/admin/register', {
        name: adminForm.name.trim(),
        email: adminForm.email.trim(),
        password: adminForm.password,
        phone: (adminForm.phone || '').trim()
      });
      alert('Admin registered. They can log in with the provided email and password.');
      setAdminForm({ name: '', email: '', password: '', phone: '' });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to register admin.');
    } finally {
      setAdminSubmitting(false);
    }
  };

  return (
    <div className="admin-settings-page">
      <div className="admin-settings-page-header">
        <h1>Settings</h1>
        <p>Logout, add admins, and other owner-controlled options for your project.</p>
      </div>

      <div className="admin-settings-page-cards">
        <div className="admin-settings-page-card">
          <h2>Logout</h2>
          <p>Sign out of the admin panel.</p>
          <button type="button" className="admin-settings-page-btn admin-settings-page-btn-red" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt"></i> Logout
          </button>
        </div>
        <div className="admin-settings-page-card">
          <h2>Add Admin (Register)</h2>
          <p>Register a new admin. They can log in at the admin login page.</p>
          <form onSubmit={handleAddAdminSubmit} className="admin-settings-page-form">
            <div className="admin-settings-page-form-group">
              <label>Name *</label>
              <input type="text" value={adminForm.name} onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })} placeholder="Full name" required />
            </div>
            <div className="admin-settings-page-form-group">
              <label>Email *</label>
              <input type="email" value={adminForm.email} onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })} placeholder="admin@example.com" required />
            </div>
            <div className="admin-settings-page-form-group">
              <label>Password * (min 6)</label>
              <input type="password" value={adminForm.password} onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })} placeholder="••••••••" required minLength={6} />
            </div>
            <div className="admin-settings-page-form-group">
              <label>Phone (optional)</label>
              <input type="text" value={adminForm.phone} onChange={(e) => setAdminForm({ ...adminForm, phone: e.target.value })} placeholder="Phone" />
            </div>
            <div className="admin-settings-page-form-actions">
              <button type="submit" className="admin-settings-page-btn admin-settings-page-btn-green" disabled={adminSubmitting}>
                {adminSubmitting ? 'Registering...' : 'Register Admin'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
