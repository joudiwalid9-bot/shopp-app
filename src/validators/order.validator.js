const { body } = require('express-validator');

const { ADMIN_SETTABLE_STATUSES } = require('../models/order.model');

const toLower = (v) => (typeof v === 'string' ? v.toLowerCase() : v);

const placeOrderSchema = [
  body('address').trim().notEmpty().withMessage('Address is required').isLength({ min: 5, max: 500 }).withMessage('Address is required'),
];

const updateStatusSchema = [
  body('status')
    .trim()
    .customSanitizer(toLower)
    .isIn(ADMIN_SETTABLE_STATUSES)
    .withMessage(`Status must be one of: ${ADMIN_SETTABLE_STATUSES.join(', ')}`),
];

module.exports = { placeOrderSchema, updateStatusSchema };
