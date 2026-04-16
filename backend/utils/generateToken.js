import jwt from 'jsonwebtoken';

/**
 * Generate JWT token for authentication
 * @param {string} id - User/Partner ID
 * @param {string} userType - 'user' or 'partner'
 * @returns {string} JWT token
 */
const generateToken = (id, userType = 'user') => {
  try {
    const payload = {
      id,
      userType // Add userType to token payload
    };

    const secret = process.env.JWT_SECRET || 'your_jwt_secret_key_here_change_this_in_production';
    const expiresIn = process.env.JWT_EXPIRE || '7d';

    return jwt.sign(payload, secret, {
      expiresIn
    });
  } catch (error) {
    console.error('Token generation error:', error);
    throw new Error('Failed to generate token');
  }
};

export default generateToken;