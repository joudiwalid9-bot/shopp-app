const express = require('express');

const controller = require('../controllers/subCategory.controller');
const validate = require('../middleware/validate');
const {
  createSubCategorySchema,
  updateSubCategorySchema,
} = require('../validators/subCategory.validator');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

// Public reads
router.get('/', controller.getAll);
router.get('/:id', controller.getOne);

// Admin-only writes
router.post('/', protect, admin, validate(createSubCategorySchema), controller.create);
router.put('/:id', protect, admin, validate(updateSubCategorySchema), controller.update);
router.delete('/:id', protect, admin, controller.remove);

module.exports = router;
