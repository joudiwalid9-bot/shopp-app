const { body } = require('express-validator');

const rateSchema = [
  body('stars')
    .notEmpty()
    .withMessage('Stars are required')
    .bail()
    .isInt({ min: 0, max: 5 })
    .withMessage('Stars must be between 0 and 5')
    .toInt(),
];

module.exports = { rateSchema };
