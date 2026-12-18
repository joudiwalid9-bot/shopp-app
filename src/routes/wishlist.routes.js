const express = require('express');

const controller = require('../controllers/wishlist.controller');
const validate = require('../middleware/validate');
const { addToWishlistSchema } = require('../validators/wishlist.validator');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Every wishlist route requires a logged-in user and acts on their own wishlist.
router.use(protect);

router.get('/', controller.get);
router.post('/', validate(addToWishlistSchema), controller.add);
router.delete('/:productId', controller.remove);

module.exports = router;
