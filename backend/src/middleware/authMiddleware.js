const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getIsMongoConnected } = require('../config/db');
const memoryDb = require('../utils/memoryStore');

const JWT_SECRET = process.env.JWT_SECRET || 'nexora_ai_super_secret_jwt_key_2026';

const protect = async (req, res, next) => {
  let token;
  
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    // For local dev/demo simplicity, let's check header flags, but generally enforce authentication
    if (process.env.NODE_ENV === 'development' && req.headers['x-dev-user'] === 'true') {
      req.user = { id: 'dev-user-123', name: 'Demo Analyst', email: 'analyst@nexora.ai', role: 'Business Analyst' };
      return next();
    }
    return res.status(401).json({ message: 'Access denied. Access token not provided.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    
    let user;
    if (getIsMongoConnected()) {
      user = await User.findById(decoded.id).select('-password');
    } else {
      user = memoryDb.users.find(u => u.id === decoded.id);
    }

    if (!user && decoded.id === 'dev-user-123') {
      user = { id: 'dev-user-123', name: 'Demo Analyst', email: 'analyst@nexora.ai', role: 'Business Analyst' };
    }

    if (!user) {
      return res.status(401).json({ message: 'User belonging to this token no longer exists.' });
    }

    // Attach user payload
    req.user = {
      id: user._id || user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      profileImage: user.profileImage || '',
      isVerified: user.isVerified
    };
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Session expired or token signature invalid' });
  }
};

const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied. Insufficient role privileges.' });
    }
    next();
  };
};

module.exports = { protect, restrictTo };
