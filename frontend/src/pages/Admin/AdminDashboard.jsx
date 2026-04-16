import React, { useState, useEffect } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import api from '../../utils/api';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const location = useLocation();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/admin/stats');
      setStats(res.data.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const menuItems = [
    { path: '/admin', label: 'Dashboard', icon: 'fa-chart-line' },
    { path: '/admin/properties', label: 'Properties', icon: 'fa-building' },
    { path: '/admin/settings', label: 'Settings', icon: 'fa-cog' },
    { path: '/admin/contacts', label: 'Contact Submissions', icon: 'fa-envelope' },
    { path: '/admin/requirements', label: 'Requirements', icon: 'fa-clipboard-list' },
    { path: '/admin/bookings', label: 'Bookings', icon: 'fa-calendar-check' },
    { path: '/admin/short-stay-management', label: 'Short Stay', icon: 'fa-door-open' },
    { path: '/admin/users', label: 'Users', icon: 'fa-users' }
  ];

  return (
    <div className="admin-dashboard-page">
      <div className="admin-sidebar">
        <div className="admin-sidebar-header">
          <h2>Admin Panel</h2>
          <p>Owner Dashboard</p>
        </div>
        <nav className="admin-nav">
          {menuItems.map(item => {
            const isActive = item.path === '/admin' 
              ? location.pathname === '/admin' 
              : location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`admin-nav-item ${isActive ? 'active' : ''}`}
              >
                <i className={`fas ${item.icon}`}></i>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="admin-main">
        <div className="admin-content">
          <Outlet context={{ stats, loading, fetchStats }} />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
