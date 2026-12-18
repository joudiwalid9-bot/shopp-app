const { body } = require('express-validator');

const nameChain = (chain) =>
  chain.trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }).withMessage('Name is too long');

const createCategorySchema = [nameChain(body('name'))];
const updateCategorySchema = [nameChain(body('name'))];

module.exports = { createCategorySchema, updateCategorySchema };
