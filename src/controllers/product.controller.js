const productService = require('../services/product.service');
const ApiError = require('../utils/ApiError');

// POST /api/products  (admin, multipart/form-data with "image" file)
async function create(req, res, next) {
  try {
    if (!req.file) {
      throw new ApiError(400, 'image file is required');
    }
    const product = await productService.create({
      ...req.body,
      image: `/uploads/${req.file.filename}`,
    });
    return res.status(201).json(product);
  } catch (err) {
    return next(err);
  }
}

// GET /api/products  (public) — ?page= &category= &subCategory= &search=
async function list(req, res, next) {
  try {
    return res.json(
      await productService.list({
        page: req.query.page,
        category: req.query.category,
        subCategory: req.query.subCategory,
        search: req.query.search,
      })
    );
  } catch (err) {
    return next(err);
  }
}

// GET /api/products/:id  (public)
async function getOne(req, res, next) {
  try {
    return res.json(await productService.getById(req.params.id));
  } catch (err) {
    return next(err);
  }
}

// PUT /api/products/:id  (admin) — optional new "image" file
async function update(req, res, next) {
  try {
    const newImageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
    return res.json(await productService.update(req.params.id, req.body, newImageUrl));
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/products/:id  (admin)
async function remove(req, res, next) {
  try {
    await productService.remove(req.params.id);
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
}

module.exports = { create, list, getOne, update, remove };
