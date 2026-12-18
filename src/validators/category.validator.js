const { z } = require('zod');

const name = z.string().trim().min(1, 'Name is required').max(100, 'Name is too long');

const createCategorySchema = z.object({ name });
const updateCategorySchema = z.object({ name });

module.exports = { createCategorySchema, updateCategorySchema };
