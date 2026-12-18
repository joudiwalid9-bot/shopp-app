const { validationResult } = require('express-validator');

// Runs an array of express-validator chains, then returns 400 with the list
// of field errors if any failed. Sanitizers in the chains (trim, toInt,
// case-normalization, etc.) mutate req.body in place on success.
function validate(chains) {
  return async (req, res, next) => {
    for (const chain of chains) {
      // eslint-disable-next-line no-await-in-loop
      await chain.run(req);
    }

    const result = validationResult(req);
    if (!result.isEmpty()) {
      const errors = result.array({ onlyFirstError: true }).map((e) => ({
        field: e.path,
        message: e.msg,
      }));
      return res.status(400).json({ message: 'Validation failed', errors });
    }

    return next();
  };
}

module.exports = validate;
