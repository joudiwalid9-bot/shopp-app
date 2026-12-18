const express = require('express');

const controller = require('../controllers/cart.controller');
const validate = require('../middleware/validate');
const { addToCartSchema } = require('../validators/cart.validator');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Cart is only for registered (logged-in) users, and always their own.
router.use(protect);

router.get('/', controller.get);
router.post('/', validate(addToCartSchema), controller.add);
router.delete('/', controller.clear);

module.exports = router;
