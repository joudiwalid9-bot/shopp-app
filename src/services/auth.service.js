const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('../models/user.model');
const config = require('../config');
const ApiError = require('../utils/ApiError');

// Sign a JWT carrying the user id and role, expiring in 7d (JWT_EXPIRES_IN).
function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}

// Shape the user object returned to clients (never include the password hash).
function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email, role: user.role };
}

async function register({ name, email, password }) {
  // Request shape/format is validated by the route's zod middleware.
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, 'Email already in use');
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  // role is intentionally NOT taken from the caller — a public register
  // endpoint must not let a client make itself an admin. New users default
  // to 'user'; promote to 'admin' through a separate trusted path.
  const user = await User.create({ name, email, password: hashedPassword });

  return { token: signToken(user), user: publicUser(user) };
}

async function login({ email, password }) {
  // password has select:false on the schema, so pull it in explicitly here.
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid credentials');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid credentials');
  }

  return { token: signToken(user), user: publicUser(user) };
}

async function getUserById(id) {
  const user = await User.findById(id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  return publicUser(user);
}

module.exports = { register, login, getUserById };
