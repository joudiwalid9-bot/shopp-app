const { z } = require('zod');
const mongoose = require('mongoose');

const objectId = z
  .string()
  .refine((value) => mongoose.isValidObjectId(value), 'Must be a valid id');

const addToWishlistSchema = z.object({
  product: objectId,
});

module.exports = { addToWishlistSchema };
