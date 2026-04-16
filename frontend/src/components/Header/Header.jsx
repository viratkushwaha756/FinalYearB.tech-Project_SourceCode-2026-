import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import './Header.css';

const Header = () => {
  const { user, userType, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      {/* TOP BAR */}
      <div className="container-fluid topbar">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-5 col-md-5 col-sm-12 col-12">
              <ul className="contact-information">
                <li>
                  <a href="tel:9998882000">
                    <i className="fa fa-phone-alt"></i>
                    <span> 9998882000</span>
                  </a>
                </li>
                <li>
                  <a href="mailto:info@intellihost.in">
                    <i className="fa fa-envelope"></i>
                    <span> info@intellihost.in</span>
                  </a>
                </li>
              </ul>
            </div>

            <div className="col-lg-7 col-md-7 col-sm-12 col-12 user-login-mobile-view mt-2 mt-md-0">
              <ul className="user-login d-flex align-items-center justify-content-md-end">
                {user ? (
                  <>
                    {userType === 'admin' && (
                      <li>
                        <Link to="/admin" className="btn-topbar btn-admin-topbar">
                          <i className="fa fa-cog"></i> Admin Panel
                        </Link>
                      </li>
                    )}
                    {userType === 'user' && (
                      <>
                        <li>
                          <Link to="/user/contact-requests" className="btn-topbar">
                            <i className="fa fa-eye"></i> Contact Requests
                          </Link>
                        </li>
                        <li>
                          <Link to="/user/favorite" className="btn-topbar">
                            <i className="fa fa-heart"></i> Favorites
                          </Link>
                        </li>
                      </>
                    )}
                    {userType === 'partner' && (
                      <li>
                        <Link to="/partner/properties" className="btn-topbar">
                          <i className="fa fa-building"></i> My Properties
                        </Link>
                      </li>
                    )}
                    <li>
                      <Link to={userType === 'user' ? '/user/profile' : userType === 'admin' ? '/admin' : '/partner/profile'} className="btn-topbar">
                        <i className="fa fa-user"></i> Profile
                      </Link>
                    </li>
                    <li>
                      <button onClick={handleLogout} className="btn-topbar">
                        <i className="fa fa-sign-out-alt"></i> Logout
                      </button>
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      <Link to="/login" className="btn-login-topbar">
                        <i className="fa fa-arrow-right"></i> Login
                      </Link>
                    </li>
                    <li>
                      <Link to="/admin/login" className="btn-topbar btn-admin-topbar">
                        <i className="fa fa-user-shield"></i> Admin Login
                      </Link>
                    </li>
                    <li>
                      <Link to="/register" className="btn-register-topbar">
                        <i className="fa fa-user-plus"></i> Register
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN HEADER */}
      <header className="header">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-3 col-md-3 col-sm-4 col-6">
              <Link to="/" className="logo-container">
                <img src="/images/logo1.png" alt="IntelliHOST Logo" className="logo-image" />
              </Link>
            </div>

            <div className="col-lg-9 col-md-9 col-sm-8 col-6">
              <nav className="navbar navbar-expand-lg navbar-light float-right">
                <button
                  className="navbar-toggler"
                  type="button"
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                >
                  <span className="navbar-toggler-icon"></span>
                </button>

                <div className={`collapse navbar-collapse ${isMenuOpen ? 'show' : ''}`}>
                  <ul className="navbar-nav">
                    <li className="nav-item">
                      <Link className="nav-link" to="/">Home</Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link" to="/about-us">About Us</Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link" to="/our-services">Our Services</Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link" to="/partner/post-property"> List Property</Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link" to="/post-requirement"> Requirements</Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link" to="/contact-us">Contact</Link>
                    </li>
                  </ul>
                </div>
              </nav>
            </div>
          </div>
        </div>
      </header>
    </>
  );
};

export default Header;
