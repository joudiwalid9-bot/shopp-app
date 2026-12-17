// Validates req.body against a zod schema before the request reaches the
// controller. On failure it responds 400 with the list of field errors; on
// success it replaces req.body with the parsed, normalized data.
function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      }));
      return res.status(400).json({ message: 'Validation failed', errors });
    }

    req.body = result.data;
    return next();
  };
}

module.exports = validate;
