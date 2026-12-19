const express = require('express');

const controller = require('../controllers/product.controller');
const ratingController = require('../controllers/rating.controller');
const commentController = require('../controllers/comment.controller');
const validate = require('../middleware/validate');
const { createProductSchema, updateProductSchema } = require('../validators/product.validator');
const { rateSchema } = require('../validators/rating.validator');
const { commentSchema } = require('../validators/comment.validator');
const { protect, admin, customerOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// Public reads
router.get('/', controller.list);
router.get('/:id', controller.getOne);

// Only registered customers can rate a product (0-5) — admins don't rate.
router.post('/:id/ratings', protect, customerOnly, validate(rateSchema), ratingController.rate);

// Comments: anyone can read (paginated); only registered customers can add.
router.get('/:id/comments', commentController.list);
router.post('/:id/comments', protect, customerOnly, validate(commentSchema), commentController.create);

// Admin-only writes. multer parses multipart/form-data (image + text fields)
// and must run before validation so req.body is populated.
router.post('/', protect, admin, upload.single('image'), validate(createProductSchema), controller.create);
router.put('/:id', protect, admin, upload.single('image'), validate(updateProductSchema), controller.update);
router.delete('/:id', protect, admin, controller.remove);

module.exports = router;
