const { z } = require('zod');
const mongoose = require('mongoose');

const objectId = z
  .string()
  .refine((value) => mongoose.isValidObjectId(value), 'Must be a valid id');

const SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const size = z
  .string()
  .trim()
  .toUpperCase()
  .pipe(z.enum(SIZES, { error: 'Size must be one of: XS, S, M, L, XL' }));

const addToCartSchema = z.object({
  product: objectId,
  quantity: z.coerce.number().int('Quantity must be a whole number').min(1, 'Quantity must be at least 1').default(1),
  size,
});

module.exports = { addToCartSchema };
