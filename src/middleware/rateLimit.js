const { rateLimit } = require('express-rate-limit');

// Brute-force protection for the login endpoint: at most 10 attempts per IP
// every 15 minutes. Exceeding it returns HTTP 429.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Please try again later.' },
});

module.exports = { loginLimiter };
