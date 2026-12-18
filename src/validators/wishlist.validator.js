const { body } = require('express-validator');
const mongoose = require('mongoose');

const addToWishlistSchema = [
  body('product').trim().custom((value) => mongoose.isValidObjectId(value)).withMessage('Must be a valid id'),
];

module.exports = { addToWishlistSchema };
