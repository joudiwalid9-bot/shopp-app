const categoryService = require('../services/category.service');

// POST /api/categories  (admin)
async function create(req, res, next) {
  try {
    return res.status(201).json(await categoryService.create(req.body));
  } catch (err) {
    return next(err);
  }
}

// GET /api/categories  (public)
async function getAll(req, res, next) {
  try {
    return res.json(await categoryService.getAll());
  } catch (err) {
    return next(err);
  }
}

// GET /api/categories/:id  (public) — includes its subcategories
async function getOne(req, res, next) {
  try {
    return res.json(await categoryService.getById(req.params.id));
  } catch (err) {
    return next(err);
  }
}

// PUT /api/categories/:id  (admin)
async function update(req, res, next) {
  try {
    return res.json(await categoryService.update(req.params.id, req.body));
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/categories/:id  (admin)
async function remove(req, res, next) {
  try {
    await categoryService.remove(req.params.id);
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
}

module.exports = { create, getAll, getOne, update, remove };
