const { z } = require('zod');

const { ORDER_STATUSES } = require('../models/order.model');

const placeOrderSchema = z.object({
  address: z.string().trim().min(5, 'Address is required').max(500, 'Address is too long'),
});

const updateStatusSchema = z.object({
  status: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.enum(ORDER_STATUSES, { error: `Status must be one of: ${ORDER_STATUSES.join(', ')}` })),
});

module.exports = { placeOrderSchema, updateStatusSchema };
