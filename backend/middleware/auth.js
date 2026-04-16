// middleware/auth.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Admin = require('../models/Admin');

const JWT_SECRET = process.env.JWT_SECRET || 'intelli_host_jwt_secret_key_2025_change_this';

// Protect routes - verify JWT token
exports.protect = async (req, res, next) => {
  let token;

  // Get token from header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } 
  // Also check for token in cookies
  else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  if (!token) {
    return res.status(401).json({ 
      success: false,
      message: 'Not authorized, no token provided' 
    });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Find user/admin (without password)
    let user = null;
    if (decoded.role === 'admin') {
      user = await Admin.findById(decoded.userId).select('-password');
    } else {
      user = await User.findById(decoded.userId).select('-password');
    }
    
    if (!user) {
      return res.status(401).json({ 
        success: false,
        message: decoded.role === 'admin'
          ? 'Admin not found or account deleted'
          : 'User not found or account deleted'
      });
    }

    // Add user to request object
    req.user = user;
    req.userId = user._id;
    req.userType = decoded.role === 'admin' ? 'admin' : user.role; // 'user', 'admin', or 'host'
    
    // Store token for optional use
    req.token = token;
    
    next();
  } catch (error) {
    console.error('🔥 Auth middleware error:', error.message);
    
    // Handle different JWT errors
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid token, please login again' 
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false,
        message: 'Token expired, please login again' 
      });
    }
    
    // Generic error
    return res.status(401).json({ 
      success: false,
      message: 'Not authorized to access this route' 
    });
  }
};

// Grant access to specific roles
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        success: false,
        message: 'User not authenticated' 
      });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user.role}' is not authorized to access this route. Required roles: ${roles.join(', ')}`
      });
    }
    
    next();
  };
};

// Admin-only middleware (convenience wrapper)
exports.adminOnly = (req, res, next) => {
  return exports.authorize('admin')(req, res, next);
};

// Host-only middleware (for property owners)
exports.hostOnly = (req, res, next) => {
  return exports.authorize('host')(req, res, next);
};

// User or Host middleware (both regular users and hosts)
exports.userOrHost = (req, res, next) => {
  return exports.authorize('user', 'host')(req, res, next);
};

// Optional authentication (sets user if token exists, but doesn't require it)
exports.optional = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next(); // Continue without user
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (user) {
      req.user = user;
      req.userId = user._id;
      req.userType = user.role;
      req.token = token;
    }
    
    next();
  } catch (error) {
    // Don't fail for optional auth, just continue without user
    next();
  }
};