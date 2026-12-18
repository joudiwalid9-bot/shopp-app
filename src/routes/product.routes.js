const express = require('express');

const controller = require('../controllers/product.controller');
const validate = require('../middleware/validate');
const { createProductSchema, updateProductSchema } = require('../validators/product.validator');
const { protect, admin } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// Public reads
router.get('/', controller.list);
router.get('/:id', controller.getOne);

// Admin-only writes. multer parses multipart/form-data (image + text fields)
// and must run before validation so req.body is populated.
router.post('/', protect, admin, upload.single('image'), validate(createProductSchema), controller.create);
router.put('/:id', protect, admin, upload.single('image'), validate(updateProductSchema), controller.update);
router.delete('/:id', protect, admin, controller.remove);

module.exports = router;
