const jwt = require('jsonwebtoken');

const config = require('../config');

// Verifies the Bearer token and attaches { id, role } to req.user.
function protect(req, res, next) {
  const header = req.headers.authorization || '';

  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  const token = header.slice('Bearer '.length).trim();

  try {
    req.user = jwt.verify(token, config.jwtSecret);
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

// Restricts a route to the given roles, e.g. authorize('admin', 'manager').
// Must run after `protect` (it relies on req.user being set).
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    return next();
  };
}

// Admin-only guard. Must run after `protect`. Convenience over authorize('admin').
function admin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  return next();
}

// Customer-only guard. Must run after `protect`. Admins manage the shop but
// cannot shop: no cart, wishlist, checkout, or order history of their own.
function customerOnly(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authenticated' });
  }
  if (req.user.role === 'admin') {
    return res.status(403).json({ message: 'Admins cannot shop. Please use a customer account.' });
  }
  return next();
}

module.exports = { protect, authorize, admin, customerOnly };
