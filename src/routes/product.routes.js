const express = require('express');

const controller = require('../controllers/product.controller');
const ratingController = require('../controllers/rating.controller');
const commentController = require('../controllers/comment.controller');
const validate = require('../middleware/validate');
const { createProductSchema, updateProductSchema } = require('../validators/product.validator');
const { rateSchema } = require('../validators/rating.validator');
const { commentSchema } = require('../validators/comment.validator');
const { protect, admin } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// Public reads
router.get('/', controller.list);
router.get('/:id', controller.getOne);

// Any logged-in user can rate a product (0-5)
router.post('/:id/ratings', protect, validate(rateSchema), ratingController.rate);

// Comments: anyone can read (paginated), logged-in users can add
router.get('/:id/comments', commentController.list);
router.post('/:id/comments', protect, validate(commentSchema), commentController.create);

// Admin-only writes. multer parses multipart/form-data (image + text fields)
// and must run before validation so req.body is populated.
router.post('/', protect, admin, upload.single('image'), validate(createProductSchema), controller.create);
router.put('/:id', protect, admin, upload.single('image'), validate(updateProductSchema), controller.update);
router.delete('/:id', protect, admin, controller.remove);

module.exports = router;
