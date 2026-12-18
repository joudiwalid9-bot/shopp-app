const { z } = require('zod');
const mongoose = require('mongoose');

const name = z.string().trim().min(1, 'Name is required').max(100, 'Name is too long');
const objectId = z
  .string()
  .refine((value) => mongoose.isValidObjectId(value), 'Must be a valid id');

const createSubCategorySchema = z.object({
  name,
  category: objectId,
});

const updateSubCategorySchema = z
  .object({
    name: name.optional(),
    category: objectId.optional(),
  })
  .refine(
    (data) => data.name !== undefined || data.category !== undefined,
    'Provide a name or category to update'
  );

module.exports = { createSubCategorySchema, updateSubCategorySchema };
