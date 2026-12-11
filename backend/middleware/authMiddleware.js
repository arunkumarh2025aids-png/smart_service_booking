const jwt = require('jsonwebtoken');
const User = require('../models/User');
const env = require('../config/env');

const getJwtSecret = () => process.env.JWT_SECRET || env.jwtSecret;

/**
 * Verify JWT Bearer token and attach authenticated user to req.user.
 */
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please provide a valid Bearer token.',
      });
    }

    const token = authHeader.split(' ')[1];
    const secret = getJwtSecret();
    if (!secret) {
      return res.status(500).json({
        success: false,
        message: 'Authentication service is not configured (JWT_SECRET missing).',
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, secret);
    } catch (_jwtError) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired authentication token.',
      });
    }

    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User belonging to this token no longer exists.',
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact support.',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(503).json({
      success: false,
      message: 'Authentication service temporarily unavailable.',
    });
  }
};

/**
 * Attach req.user if a valid token is present without blocking unauthenticated requests.
 */
const optionalAuth = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const secret = getJwtSecret();
    if (authHeader.startsWith('Bearer ') && secret) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, secret);
      const user = await User.findById(decoded.id).select('-password');
      if (user && user.isActive !== false) {
        req.user = user;
      }
    }
  } catch (_error) {
    // Ignore invalid optional tokens
  }
  next();
};

/**
 * Restrict route access to specific user roles.
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${allowedRoles.join(' or ')}.`,
      });
    }

    next();
  };
};

module.exports = {
  protect,
  optionalAuth,
  authorize,
};

