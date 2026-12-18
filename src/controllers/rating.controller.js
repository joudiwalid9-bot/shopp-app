const ratingService = require('../services/rating.service');

// POST /api/products/:id/ratings  (any logged-in user)
async function rate(req, res, next) {
  try {
    const result = await ratingService.rate(req.params.id, req.user.id, req.body.stars);
    return res.json(result);
  } catch (err) {
    return next(err);
  }
}

module.exports = { rate };
