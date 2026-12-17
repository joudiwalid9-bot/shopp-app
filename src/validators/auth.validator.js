const { z } = require('zod');

// Email: trim + lowercase first, then validate the normalized value's format.
const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email('A valid email is required'));

// Password: length + character-class constraints.
const strongPassword = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(64, 'Password must be at most 64 characters')
  .regex(/[a-z]/, 'Password must contain a lowercase letter')
  .regex(/[A-Z]/, 'Password must contain an uppercase letter')
  .regex(/[0-9]/, 'Password must contain a number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain a special character');

// Unknown keys (e.g. a client-sent "role") are stripped by default, so they
// never reach the service — reinforcing that registration can't set a role.
const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Name is too long'),
  email,
  password: strongPassword,
});

const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
});

module.exports = { registerSchema, loginSchema };
