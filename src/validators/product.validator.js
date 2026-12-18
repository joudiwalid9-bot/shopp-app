const { body } = require('express-validator');
const mongoose = require('mongoose');

const SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const SIZE_MSG = 'Size must be one of: XS, S, M, L, XL';
const toUpper = (v) => (typeof v === 'string' ? v.toUpperCase() : v);
const isObjectId = (value) => mongoose.isValidObjectId(value);

const createProductSchema = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 200 }).withMessage('Name is too long'),
  body('description').optional().trim().isLength({ max: 2000 }).withMessage('Description is too long'),
  body('size').trim().customSanitizer(toUpper).isIn(SIZES).withMessage(SIZE_MSG),
  body('price').notEmpty().withMessage('Price is required').bail().isFloat({ min: 0 }).withMessage('Price must be >= 0').toFloat(),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be a non-negative integer').toInt(),
  body('subCategory').trim().custom(isObjectId).withMessage('Must be a valid id'),
];

const updateProductSchema = [
  body('name').optional().trim().notEmpty().withMessage('Name is required').isLength({ max: 200 }),
  body('description').optional().trim().isLength({ max: 2000 }).withMessage('Description is too long'),
  body('size').optional().trim().customSanitizer(toUpper).isIn(SIZES).withMessage(SIZE_MSG),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be >= 0').toFloat(),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be a non-negative integer').toInt(),
  body('subCategory').optional().trim().custom(isObjectId).withMessage('Must be a valid id'),
];

module.exports = { createProductSchema, updateProductSchema };
