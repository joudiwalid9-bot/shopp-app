const { body } = require('express-validator');

const registerSchema = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }).withMessage('Name is too long'),
  body('email')
    .trim()
    .customSanitizer((v) => (typeof v === 'string' ? v.toLowerCase() : v))
    .notEmpty()
    .withMessage('A valid email is required')
    .bail()
    .isEmail()
    .withMessage('A valid email is required'),
  body('password')
    .isString()
    .withMessage('Password is required')
    .bail()
    .isLength({ min: 8, max: 64 })
    .withMessage('Password must be between 8 and 64 characters')
    .matches(/[a-z]/)
    .withMessage('Password must contain a lowercase letter')
    .matches(/[A-Z]/)
    .withMessage('Password must contain an uppercase letter')
    .matches(/[0-9]/)
    .withMessage('Password must contain a number')
    .matches(/[^A-Za-z0-9]/)
    .withMessage('Password must contain a special character'),
];

const loginSchema = [
  body('email')
    .trim()
    .customSanitizer((v) => (typeof v === 'string' ? v.toLowerCase() : v))
    .notEmpty()
    .withMessage('A valid email is required')
    .bail()
    .isEmail()
    .withMessage('A valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

module.exports = { registerSchema, loginSchema };
