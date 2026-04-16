import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import api from '../../utils/api';
import { getBedroomImage } from '../../utils/imageUtils';
import './User.css';

const UserProfile = () => {
  const { user, fetchUser, logout } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    gender: ''
  });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [stats, setStats] = useState({
    totalBookings: 0,
    activeBookings: 0,
    favoriteProperties: 0,
    contactRequests: 0
  });

  // Room categories with images
  const roomCategories = [
    {
      type: 'PG',
      icon: '🏠',
      description: 'Perfect for students and working professionals',
      rooms: [
        { name: 'Single Room', image: getBedroomImage(0), price: '₹5,000 - ₹8,000', amenities: ['WiFi', 'Food', 'Laundry'] },
        { name: 'Double Room', image: getBedroomImage(1), price: '₹3,500 - ₹6,000', amenities: ['WiFi', 'Food', 'AC'] },
        { name: 'Triple Room', image: getBedroomImage(2), price: '₹2,800 - ₹4,500', amenities: ['WiFi', 'Food', 'TV'] }
      ]
    },
    {
      type: 'Hostel',
      icon: '🏢',
      description: 'Great for groups and budget stays',
      rooms: [
        { name: 'Single Room', image: getBedroomImage(3), price: '₹6,000 - ₹9,000', amenities: ['WiFi', 'Mess', 'Gym'] },
        { name: 'Double Room', image: getBedroomImage(4), price: '₹4,000 - ₹7,000', amenities: ['WiFi', 'Mess', 'Study'] },
        { name: 'Triple Room', image: getBedroomImage(5), price: '₹3,000 - ₹5,000', amenities: ['WiFi', 'Mess', 'Sports'] }
      ]
    },
    {
      type: 'Studio',
      icon: '🏡',
      description: 'Private apartments with all amenities',
      rooms: [
        { name: 'Studio 1BHK', image: getBedroomImage(6), price: '₹12,000 - ₹18,000', amenities: ['Kitchen', 'AC', 'Parking'] },
        { name: 'Studio 2BHK', image: getBedroomImage(7), price: '₹18,000 - ₹25,000', amenities: ['Kitchen', 'AC', 'Furnished'] },
        { name: 'Luxury Studio', image: getBedroomImage(8), price: '₹25,000+', amenities: ['Pool', 'Gym', 'Security'] }
      ]
    }
  ];

  const menuItems = [
    { id: 'profile', icon: '👤', label: 'Profile', color: '#ff7eb3' },
    { id: 'bookings', icon: '📅', label: 'Bookings', color: '#ff758c' },
    { id: 'favorites', icon: '❤️', label: 'Favorites', color: '#ff6ba7' },
    { id: 'rooms', icon: '🏠', label: 'Room Types', color: '#ff4d94' },
    { id: 'settings', icon: '⚙️', label: 'Settings', color: '#ff9ac6' }
  ];

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        gender: user.gender || ''
      });
      
      // Simulate fetching stats
      setStats({
        totalBookings: 5,
        activeBookings: 2,
        favoriteProperties: 8,
        contactRequests: 12
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put('/users/profile', formData);
      await fetchUser();
      alert('Profile updated successfully');
    } catch (error) {
      alert('Error updating profile');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (!user) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading profile...</p>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'bookings':
        return (
          <div className="tab-content">
            <h3>My Bookings</h3>
            <div className="stats-cards">
              <div className="stat-card">
                <div className="stat-icon">📅</div>
                <div className="stat-info">
                  <div className="stat-number">{stats.totalBookings}</div>
                  <div className="stat-label">Total Bookings</div>
                </div>
              </div>
              <div className="stat-card active">
                <div className="stat-icon">✅</div>
                <div className="stat-info">
                  <div className="stat-number">{stats.activeBookings}</div>
                  <div className="stat-label">Active Bookings</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">⏳</div>
                <div className="stat-info">
                  <div className="stat-number">3</div>
                  <div className="stat-label">Pending</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">💰</div>
                <div className="stat-info">
                  <div className="stat-number">₹24,500</div>
                  <div className="stat-label">Total Spent</div>
                </div>
              </div>
            </div>
            <div className="booking-list">
              <div className="empty-state">
                <div className="empty-icon">📅</div>
                <h4>No Active Bookings</h4>
                <p>You haven't made any bookings yet.</p>
                <a href="/properties" className="btn btn-primary">Browse Properties</a>
              </div>
            </div>
          </div>
        );

      case 'favorites':
        return (
          <div className="tab-content">
            <h3>Favorite Properties</h3>
            <div className="stats-cards">
              <div className="stat-card">
                <div className="stat-icon">❤️</div>
                <div className="stat-info">
                  <div className="stat-number">{stats.favoriteProperties}</div>
                  <div className="stat-label">Saved Properties</div>
                </div>
              </div>
            </div>
            <div className="favorites-grid">
              <div className="empty-state">
                <div className="empty-icon">❤️</div>
                <h4>No Favorites Yet</h4>
                <p>Save properties you like by clicking the heart icon.</p>
                <a href="/properties" className="btn btn-primary">Browse Properties</a>
              </div>
            </div>
          </div>
        );

      case 'rooms':
        return (
          <div className="tab-content">
            <h3>Available Room Categories</h3>
            <p className="section-description">Explore different accommodation types tailored for your needs</p>
            
            {roomCategories.map((category, catIndex) => (
              <div key={catIndex} className="room-category-card">
                <div className="category-header">
                  <div className="category-icon">{category.icon}</div>
                  <div className="category-info">
                    <h4>{category.type} Rooms</h4>
                    <p>{category.description}</p>
                  </div>
                </div>
                <div className="room-grid">
                  {category.rooms.map((room, roomIndex) => (
                    <div key={roomIndex} className="room-card">
                      <div className="room-image-container">
                        <img
                          src={room.image}
                          alt={room.name}
                          className="room-image"
                          onError={(e) => {
                            e.target.src = getBedroomImage((catIndex * 3 + roomIndex) % 9);
                          }}
                        />
                        <div className="room-overlay">
                          <button className="view-details-btn">View Details</button>
                        </div>
                      </div>
                      <div className="room-content">
                        <h5>{room.name}</h5>
                        <div className="room-price">{room.price}/month</div>
                        <div className="room-amenities">
                          {room.amenities.map((amenity, idx) => (
                            <span key={idx} className="amenity-tag">{amenity}</span>
                          ))}
                        </div>
                        <a href="/properties" className="room-book-btn">Browse Similar</a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        );

      case 'settings':
        return (
          <div className="tab-content">
            <h3>Account Settings</h3>
            <div className="settings-options">
              <div className="setting-card">
                <div className="setting-icon">🔒</div>
                <div className="setting-info">
                  <h5>Change Password</h5>
                  <p>Update your password for better security</p>
                </div>
                <button className="setting-action-btn">Change</button>
              </div>
              <div className="setting-card">
                <div className="setting-icon">📧</div>
                <div className="setting-info">
                  <h5>Email Preferences</h5>
                  <p>Manage your email notifications</p>
                </div>
                <button className="setting-action-btn">Manage</button>
              </div>
              <div className="setting-card">
                <div className="setting-icon">🔔</div>
                <div className="setting-info">
                  <h5>Notification Settings</h5>
                  <p>Control your push notifications</p>
                </div>
                <button className="setting-action-btn">Configure</button>
              </div>
              <div className="setting-card danger">
                <div className="setting-icon">🚪</div>
                <div className="setting-info">
                  <h5>Logout</h5>
                  <p>Sign out from all devices</p>
                </div>
                <button className="setting-action-btn danger" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="tab-content">
            <div className="profile-header">
              <div className="profile-avatar">
                <span className="avatar-text">
                  {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </span>
              </div>
              <div className="profile-info-header">
                <h3>{user.name || 'User'}</h3>
                <p className="member-since">Member since {formatDate(user.createdAt)}</p>
                <div className="profile-badges">
                  <span className="badge verified">Verified User</span>
                  <span className="badge active">Active</span>
                </div>
              </div>
            </div>

            <div className="profile-form-section">
              <h4>Edit Profile Information</h4>
              <form onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name</label>
                    <div className="input-with-icon">
                      <i className="fas fa-user"></i>
                      <input
                        type="text"
                        name="name"
                        className="form-control"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                        required
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Email Address</label>
                    <div className="input-with-icon">
                      <i className="fas fa-envelope"></i>
                      <input
                        type="email"
                        name="email"
                        className="form-control"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter your email"
                        required
                      />
                    </div>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Phone Number</label>
                    <div className="input-with-icon">
                      <i className="fas fa-phone"></i>
                      <input
                        type="tel"
                        name="phone"
                        className="form-control"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="Enter your phone number"
                        required
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Gender</label>
                    <div className="input-with-icon">
                      <i className="fas fa-venus-mars"></i>
                      <select
                        name="gender"
                        className="form-control"
                        value={formData.gender}
                        onChange={handleChange}
                      >
                        <option value="">Select Gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-save" disabled={loading}>
                    {loading ? (
                      <>
                        <i className="fas fa-spinner fa-spin"></i> Updating...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-save"></i> Save Changes
                      </>
                    )}
                  </button>
                  <button type="button" className="btn btn-cancel" onClick={() => window.history.back()}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>

            <div className="profile-stats">
              <h4>Your Activity</h4>
              <div className="stats-grid">
                <div className="stat-item">
                  <div className="stat-number">{stats.totalBookings}</div>
                  <div className="stat-label">Total Bookings</div>
                </div>
                <div className="stat-item">
                  <div className="stat-number">{stats.activeBookings}</div>
                  <div className="stat-label">Active Bookings</div>
                </div>
                <div className="stat-item">
                  <div className="stat-number">{stats.favoriteProperties}</div>
                  <div className="stat-label">Saved Properties</div>
                </div>
                <div className="stat-item">
                  <div className="stat-number">{stats.contactRequests}</div>
                  <div className="stat-label">Enquiries</div>
                </div>
              </div>
            </div>

            <div className="quick-actions">
              <h4>Quick Actions</h4>
              <div className="action-buttons">
                <a href="/properties" className="action-btn">
                  <i className="fas fa-search"></i>
                  <span>Browse Properties</span>
                </a>
                <a href="/user/bookings" className="action-btn">
                  <i className="fas fa-calendar-check"></i>
                  <span>View Bookings</span>
                </a>
                <a href="/user/favorite" className="action-btn">
                  <i className="fas fa-heart"></i>
                  <span>Favorites</span>
                </a>
                <a href="/post-requirement" className="action-btn">
                  <i className="fas fa-edit"></i>
                  <span>Post Requirement</span>
                </a>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="user-profile-page">
      {/* Hero Header */}
      <div className="profile-hero">
        <div className="container">
          <h1>My Account</h1>
          <p className="hero-subtitle">Manage your profile, bookings, and preferences</p>
        </div>
      </div>

      <div className="container">
        <div className="profile-container">
          {/* Sidebar Menu */}
          <div className="profile-sidebar">
            <div className="sidebar-header">
              <div className="sidebar-avatar">
                <span className="avatar-initial">
                  {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </span>
              </div>
              <div className="sidebar-user-info">
                <h4>{user.name || 'User'}</h4>
                <p>{user.email}</p>
              </div>
            </div>
            
            <div className="sidebar-menu">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  className={`menu-item ${activeTab === item.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(item.id)}
                  style={{ '--item-color': item.color }}
                >
                  <span className="menu-icon">{item.icon}</span>
                  <span className="menu-label">{item.label}</span>
                  {item.id === 'bookings' && stats.activeBookings > 0 && (
                    <span className="menu-badge">{stats.activeBookings}</span>
                  )}
                  {item.id === 'favorites' && stats.favoriteProperties > 0 && (
                    <span className="menu-badge">{stats.favoriteProperties}</span>
                  )}
                </button>
              ))}
            </div>
            
            <div className="sidebar-footer">
              <button className="support-btn">
                <i className="fas fa-headset"></i>
                <span>Help & Support</span>
              </button>
              <button className="logout-btn" onClick={handleLogout}>
                <i className="fas fa-sign-out-alt"></i>
                <span>Logout</span>
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="profile-main">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;