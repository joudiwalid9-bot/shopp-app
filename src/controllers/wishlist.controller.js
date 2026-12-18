const wishlistService = require('../services/wishlist.service');

// GET /api/wishlist  (current user's wishlist, not paginated)
async function get(req, res, next) {
  try {
    return res.json(await wishlistService.get(req.user.id));
  } catch (err) {
    return next(err);
  }
}

// POST /api/wishlist  body: { product: <id> }
async function add(req, res, next) {
  try {
    return res.status(201).json(await wishlistService.add(req.user.id, req.body.product));
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/wishlist/:productId
async function remove(req, res, next) {
  try {
    return res.json(await wishlistService.remove(req.user.id, req.params.productId));
  } catch (err) {
    return next(err);
  }
}

module.exports = { get, add, remove };
