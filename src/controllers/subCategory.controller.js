const subCategoryService = require('../services/subCategory.service');

// POST /api/subcategories  (admin)
async function create(req, res, next) {
  try {
    return res.status(201).json(await subCategoryService.create(req.body));
  } catch (err) {
    return next(err);
  }
}

// GET /api/subcategories  (public) — optional ?category=<id> filter
async function getAll(req, res, next) {
  try {
    return res.json(await subCategoryService.getAll({ category: req.query.category }));
  } catch (err) {
    return next(err);
  }
}

// GET /api/subcategories/:id  (public)
async function getOne(req, res, next) {
  try {
    return res.json(await subCategoryService.getById(req.params.id));
  } catch (err) {
    return next(err);
  }
}

// PUT /api/subcategories/:id  (admin)
async function update(req, res, next) {
  try {
    return res.json(await subCategoryService.update(req.params.id, req.body));
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/subcategories/:id  (admin)
async function remove(req, res, next) {
  try {
    await subCategoryService.remove(req.params.id);
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
}

module.exports = { create, getAll, getOne, update, remove };
