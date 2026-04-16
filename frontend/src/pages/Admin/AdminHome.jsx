import React from 'react';
import { Link } from 'react-router-dom';
import { useOutletContext } from 'react-router-dom';
import './AdminHome.css';

const AdminHome = () => {
  const { stats, loading } = useOutletContext();

  if (loading) {
    return <div className="admin-loading">Loading dashboard...</div>;
  }

  const statCards = [
    {
      title: 'Total Properties',
      value: stats?.properties?.total || 0,
      subtitle: `${stats?.properties?.active || 0} active`,
      icon: 'fa-building',
      color: 'var(--brand-primary)',
      link: '/admin/properties'
    },
    {
      title: 'Total Bookings',
      value: stats?.bookings?.total || 0,
      subtitle: `${stats?.bookings?.pending || 0} pending`,
      icon: 'fa-calendar-check',
      color: 'var(--brand-secondary)',
      link: '/admin/bookings'
    },
    {
      title: 'Contact Submissions',
      value: stats?.contacts?.total || 0,
      subtitle: `${stats?.contacts?.new || 0} new`,
      icon: 'fa-envelope',
      color: '#ff6b6b',
      link: '/admin/contacts'
    },
    {
      title: 'Requirements',
      value: stats?.requirements?.total || 0,
      subtitle: 'All requirements',
      icon: 'fa-clipboard-list',
      color: '#4caf50',
      link: '/admin/requirements'
    },
    {
      title: 'Total Users',
      value: stats?.users?.total || 0,
      subtitle: 'Registered users',
      icon: 'fa-users',
      color: '#ff9800',
      link: '/admin/users'
    }
  ];

  return (
    <div className="admin-home">
      <div className="admin-home-header">
        <h1>Dashboard Overview</h1>
        <p>Manage your website content and data</p>
      </div>
      <div className="admin-stats-grid">
        {statCards.map((card, idx) => (
          <Link key={idx} to={card.link} className="admin-stat-card">
            <div className="stat-card-icon" style={{ background: `${card.color}20`, color: card.color }}>
              <i className={`fas ${card.icon}`}></i>
            </div>
            <div className="stat-card-content">
              <h3>{card.value}</h3>
              <p className="stat-card-title">{card.title}</p>
              <p className="stat-card-subtitle">{card.subtitle}</p>
            </div>
          </Link>
        ))}
      </div>
      <div className="admin-quick-actions">
        <h2>Quick Actions</h2>
        <div className="quick-actions-grid">
          <Link to="/admin/properties?action=create" className="quick-action-btn">
            <i className="fas fa-plus"></i>
            <span>Add New Property</span>
          </Link>
          <Link to="/admin/contacts" className="quick-action-btn">
            <i className="fas fa-envelope-open"></i>
            <span>View Contact Submissions</span>
          </Link>
          <Link to="/admin/requirements" className="quick-action-btn">
            <i className="fas fa-list"></i>
            <span>Manage Requirements</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminHome;
