const express = require('express');

const controller = require('../controllers/wishlist.controller');
const validate = require('../middleware/validate');
const { addToWishlistSchema } = require('../validators/wishlist.validator');
const { protect, customerOnly } = require('../middleware/auth');

const router = express.Router();

// Wishlist is only for registered customers (not admins), on their own wishlist.
router.use(protect, customerOnly);

router.get('/', controller.get);
router.post('/', validate(addToWishlistSchema), controller.add);
router.delete('/:productId', controller.remove);

module.exports = router;
