const express = require('express');

const controller = require('../controllers/category.controller');
const validate = require('../middleware/validate');
const { createCategorySchema, updateCategorySchema } = require('../validators/category.validator');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

// Public reads
router.get('/', controller.getAll);
router.get('/:id', controller.getOne);

// Admin-only writes
router.post('/', protect, admin, validate(createCategorySchema), controller.create);
router.put('/:id', protect, admin, validate(updateCategorySchema), controller.update);
router.delete('/:id', protect, admin, controller.remove);

module.exports = router;
