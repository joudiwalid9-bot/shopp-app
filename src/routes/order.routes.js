const express = require('express');

const controller = require('../controllers/order.controller');
const validate = require('../middleware/validate');
const { placeOrderSchema, updateStatusSchema } = require('../validators/order.validator');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

// All order routes require a logged-in (registered) user.
router.use(protect);

// Checkout
router.post('/', validate(placeOrderSchema), controller.place);

// Own history (literal paths declared before "/:id")
router.get('/mine', controller.myOrders);

// Admin: all orders
router.get('/admin', admin, controller.allOrders);

// Single order + invoice PDF (owner or admin)
router.get('/:id', controller.getOne);
router.get('/:id/invoice', controller.invoice);

// Admin: update status | Customer (owner) or admin: cancel
router.patch('/:id/status', admin, validate(updateStatusSchema), controller.updateStatus);
router.patch('/:id/cancel', controller.cancel);

module.exports = router;
