const { body } = require('express-validator');

const commentSchema = [
  body('text').trim().notEmpty().withMessage('Comment text is required').isLength({ max: 1000 }).withMessage('Comment is too long'),
];

module.exports = { commentSchema };
