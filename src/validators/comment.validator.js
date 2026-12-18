const { z } = require('zod');

const commentSchema = z.object({
  text: z.string().trim().min(1, 'Comment text is required').max(1000, 'Comment is too long'),
});

module.exports = { commentSchema };
