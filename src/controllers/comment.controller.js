const commentService = require('../services/comment.service');

// POST /api/products/:id/comments  (any logged-in user)
async function create(req, res, next) {
  try {
    const comment = await commentService.add(req.params.id, req.user.id, req.body.text);
    return res.status(201).json(comment);
  } catch (err) {
    return next(err);
  }
}

// GET /api/products/:id/comments  (public) — ?page=
async function list(req, res, next) {
  try {
    return res.json(await commentService.list(req.params.id, { page: req.query.page }));
  } catch (err) {
    return next(err);
  }
}

module.exports = { create, list };
