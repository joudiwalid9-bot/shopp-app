const authService = require('../services/auth.service');

// POST /api/auth/register
async function register(req, res, next) {
  try {
    const result = await authService.register(req.body);
    return res.status(201).json(result);
  } catch (err) {
    return next(err);
  }
}

// POST /api/auth/login
async function login(req, res, next) {
  try {
    const result = await authService.login(req.body);
    return res.json(result);
  } catch (err) {
    return next(err);
  }
}

// GET /api/auth/me  (requires a valid token)
async function me(req, res, next) {
  try {
    const user = await authService.getUserById(req.user.id);
    return res.json({ user });
  } catch (err) {
    return next(err);
  }
}

module.exports = { register, login, me };
