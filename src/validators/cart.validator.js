const { body, param } = require('express-validator');
const mongoose = require('mongoose');

const SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const toUpper = (v) => (typeof v === 'string' ? v.toUpperCase() : v);
const isObjectId = (value) => mongoose.isValidObjectId(value);

const addToCartSchema = [
  body('product').trim().custom(isObjectId).withMessage('Must be a valid id'),
  body('quantity').optional().isInt({ min: 1 }).withMessage('Quantity must be at least 1').toInt(),
  body('size').trim().customSanitizer(toUpper).isIn(SIZES).withMessage('Size must be one of: XS, S, M, L, XL'),
];

const updateCartItemSchema = [
  param('itemId').custom(isObjectId).withMessage('Must be a valid id'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1').toInt(),
];

const cartItemParamSchema = [
  param('itemId').custom(isObjectId).withMessage('Must be a valid id'),
];

module.exports = { addToCartSchema, updateCartItemSchema, cartItemParamSchema };
