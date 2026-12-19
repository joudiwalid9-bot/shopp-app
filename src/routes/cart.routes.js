const express = require('express');

const controller = require('../controllers/cart.controller');
const validate = require('../middleware/validate');
const {
  addToCartSchema,
  updateCartItemSchema,
  cartItemParamSchema,
} = require('../validators/cart.validator');
const { protect, customerOnly } = require('../middleware/auth');

const router = express.Router();

// Cart is only for registered customers (not admins), and always their own.
router.use(protect, customerOnly);

router.get('/', controller.get);
router.post('/', validate(addToCartSchema), controller.add);
router.delete('/', controller.clear);
router.patch('/:itemId', validate(updateCartItemSchema), controller.setItem);
router.delete('/:itemId', validate(cartItemParamSchema), controller.removeItem);

module.exports = router;
