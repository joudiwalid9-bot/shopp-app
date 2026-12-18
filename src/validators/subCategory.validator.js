const { body } = require('express-validator');
const mongoose = require('mongoose');

const isObjectId = (value) => mongoose.isValidObjectId(value);

const createSubCategorySchema = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }).withMessage('Name is too long'),
  body('category').trim().custom(isObjectId).withMessage('Must be a valid id'),
];

const updateSubCategorySchema = [
  body('name').optional().trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }),
  body('category').optional().trim().custom(isObjectId).withMessage('Must be a valid id'),
  body().custom((value) => value.name !== undefined || value.category !== undefined).withMessage(
    'Provide a name or category to update'
  ),
];

module.exports = { createSubCategorySchema, updateSubCategorySchema };
