const cartService = require('../services/cart.service');

// GET /api/cart  (current user's cart)
async function get(req, res, next) {
  try {
    return res.json(await cartService.get(req.user.id));
  } catch (err) {
    return next(err);
  }
}

// POST /api/cart  body: { product, quantity, size }
async function add(req, res, next) {
  try {
    return res.status(201).json(await cartService.add(req.user.id, req.body));
  } catch (err) {
    return next(err);
  }
}

// PATCH /api/cart/:itemId  body: { quantity }
async function setItem(req, res, next) {
  try {
    return res.json(
      await cartService.setQuantity(req.user.id, req.params.itemId, req.body.quantity)
    );
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/cart/:itemId  (remove a single line)
async function removeItem(req, res, next) {
  try {
    return res.json(await cartService.removeItem(req.user.id, req.params.itemId));
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/cart  (clear the cart)
async function clear(req, res, next) {
  try {
    return res.json(await cartService.clear(req.user.id));
  } catch (err) {
    return next(err);
  }
}

module.exports = { get, add, setItem, removeItem, clear };
