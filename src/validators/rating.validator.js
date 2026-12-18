const { z } = require('zod');

const rateSchema = z.object({
  stars: z.coerce
    .number()
    .int('Stars must be a whole number')
    .min(0, 'Stars must be between 0 and 5')
    .max(5, 'Stars must be between 0 and 5'),
});

module.exports = { rateSchema };
