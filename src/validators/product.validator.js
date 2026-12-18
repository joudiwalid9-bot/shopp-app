const { z } = require('zod');
const mongoose = require('mongoose');

const objectId = z
  .string()
  .refine((value) => mongoose.isValidObjectId(value), 'Must be a valid id');

// Fields arrive as multipart/form-data, so everything is a string —
// price is coerced to a number.
const createProductSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(200, 'Name is too long'),
  description: z.string().trim().max(2000, 'Description is too long').optional(),
  size: z.string().trim().min(1, 'Size is required').max(50, 'Size is too long'),
  price: z.coerce.number().min(0, 'Price must be >= 0'),
  subCategory: objectId,
});

// All optional on update; the image is handled separately via multer.
const updateProductSchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  description: z.string().trim().max(2000).optional(),
  size: z.string().trim().min(1).max(50).optional(),
  price: z.coerce.number().min(0, 'Price must be >= 0').optional(),
  subCategory: objectId.optional(),
});

module.exports = { createProductSchema, updateProductSchema };
