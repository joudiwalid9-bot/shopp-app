const { body } = require('express-validator');

const { ORDER_STATUSES } = require('../models/order.model');

const toLower = (v) => (typeof v === 'string' ? v.toLowerCase() : v);

const placeOrderSchema = [
  body('address').trim().notEmpty().withMessage('Address is required').isLength({ min: 5, max: 500 }).withMessage('Address is required'),
];

const updateStatusSchema = [
  body('status')
    .trim()
    .customSanitizer(toLower)
    .isIn(ORDER_STATUSES)
    .withMessage(`Status must be one of: ${ORDER_STATUSES.join(', ')}`),
];

module.exports = { placeOrderSchema, updateStatusSchema };
