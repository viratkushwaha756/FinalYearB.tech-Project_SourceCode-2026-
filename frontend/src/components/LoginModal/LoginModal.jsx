import React, { useState, useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../utils/api';
import './LoginModal.css';

const LoginModal = ({ isOpen, onClose, onLoginSuccess, showRegister = false }) => {
  const { login, register, fetchUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [isRegisterMode, setIsRegisterMode] = useState(showRegister);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    phone: '',
    confirmPassword: '',
    gender: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Google Login Handler - Disabled
  const handleGoogleLogin = () => {
    setError('Google login is currently disabled. Please use email/password login.');
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(formData.email, formData.password, false);
    
    if (result.success) {
      onClose();
      if (onLoginSuccess) {
        onLoginSuccess();
      } else {
        // Preserve current location or redirect to home
        const returnPath = location.state?.from?.pathname || '/';
        navigate(returnPath, { replace: true });
      }
    } else {
      setError(result.message);
    }
    
    setLoading(false);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    const { confirmPassword, ...userData } = formData;
    const result = await register(userData, false);
    
    if (result.success) {
      onClose();
      if (onLoginSuccess) {
        onLoginSuccess();
      } else {
        const returnPath = location.state?.from?.pathname || '/';
        navigate(returnPath, { replace: true });
      }
    } else {
      setError(result.message);
    }
    
    setLoading(false);
  };


  // Facebook Login Handler - Disabled
  const handleFacebookLogin = () => {
    setError('Facebook login is currently disabled. Please use email/password login.');
  };

  if (!isOpen) return null;

  return (
    <div className="login-modal-overlay" onClick={onClose}>
      <div className="login-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="login-modal-header">
          <h2 className="login-modal-title">Sign In</h2>
          <button type="button" className="login-modal-close" onClick={onClose}>
            <span>&times;</span>
          </button>
        </div>

        <div className="login-modal-body">
          {error && <div className="login-error-message">{error}</div>}

          {/* Social Login Buttons - Disabled */}
          <div className="social-login-buttons" style={{ display: 'none' }}>
            <button
              type="button"
              className="social-btn social-btn-facebook"
              onClick={handleFacebookLogin}
              disabled={loading}
            >
              <span className="social-icon">f</span>
              Login with f
            </button>
            <button
              type="button"
              className="social-btn social-btn-google"
              onClick={handleGoogleLogin}
              disabled={loading}
            >
              <span className="social-icon">G+</span>
              Login with G+
            </button>
          </div>

          {/* Login Form */}
          {!isRegisterMode ? (
            <form onSubmit={handleLogin} className="login-form-modal">
              <div className="form-group-modal">
                <input
                  type="text"
                  name="email"
                  className="form-control-modal"
                  placeholder="Email address or mobile number"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group-modal password-group">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  className="form-control-modal"
                  placeholder="Password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <i className={`fas fa-eye${showPassword ? '-slash' : ''}`}></i>
                </button>
              </div>
              <div className="login-form-actions">
                <button
                  type="submit"
                  className="btn-signin"
                  disabled={loading}
                >
                  {loading ? 'Signing in...' : 'Sign in'}
                </button>
                <Link to="/forgot-password" className="forgot-password-link" onClick={onClose}>
                  Forgot Password?
                </Link>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="login-form-modal">
              <div className="form-group-modal">
                <input
                  type="text"
                  name="name"
                  className="form-control-modal"
                  placeholder="Full Name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group-modal">
                <input
                  type="text"
                  name="email"
                  className="form-control-modal"
                  placeholder="Email address or mobile number"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group-modal">
                <input
                  type="tel"
                  name="phone"
                  className="form-control-modal"
                  placeholder="Phone Number"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group-modal">
                <select
                  name="gender"
                  className="form-control-modal"
                  value={formData.gender}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="form-group-modal password-group">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  className="form-control-modal"
                  placeholder="Password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <i className={`fas fa-eye${showPassword ? '-slash' : ''}`}></i>
                </button>
              </div>
              <div className="form-group-modal password-group">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  className="form-control-modal"
                  placeholder="Confirm Password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <i className={`fas fa-eye${showPassword ? '-slash' : ''}`}></i>
                </button>
              </div>
              <div className="login-form-actions">
                <button
                  type="submit"
                  className="btn-signin"
                  disabled={loading}
                >
                  {loading ? 'Registering...' : 'Register'}
                </button>
              </div>
            </form>
          )}

          {/* Footer Link */}
          <div className="login-modal-footer">
            {!isRegisterMode ? (
              <p>
                Don't have an account?{' '}
                <button
                  type="button"
                  className="register-link"
                  onClick={() => setIsRegisterMode(true)}
                >
                  Register Now!
                </button>
              </p>
            ) : (
              <p>
                Already have an account?{' '}
                <button
                  type="button"
                  className="register-link"
                  onClick={() => setIsRegisterMode(false)}
                >
                  Sign In
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginModal;

