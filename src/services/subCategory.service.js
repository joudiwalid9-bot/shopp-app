const SubCategory = require('../models/subCategory.model');
const Category = require('../models/category.model');
const Product = require('../models/product.model');
const ApiError = require('../utils/ApiError');

function publicSubCategory(sub) {
  // When the parent is populated, expose { id, name }; otherwise just the id.
  const category =
    sub.category && sub.category._id
      ? { id: sub.category._id, name: sub.category.name }
      : sub.category;
  return { id: sub._id, name: sub.name, category };
}

async function assertCategoryExists(categoryId) {
  const exists = await Category.exists({ _id: categoryId });
  if (!exists) {
    throw new ApiError(400, 'category must reference an existing category');
  }
}

async function create({ name, category }) {
  await assertCategoryExists(category);
  const sub = await SubCategory.create({ name, category });
  return publicSubCategory(await sub.populate('category', 'name'));
}

async function getAll(filter = {}) {
  const query = {};
  if (filter.category) {
    query.category = filter.category;
  }
  const subs = await SubCategory.find(query).populate('category', 'name').sort('name');
  return subs.map(publicSubCategory);
}

async function getById(id) {
  const sub = await SubCategory.findById(id).populate('category', 'name');
  if (!sub) {
    throw new ApiError(404, 'Subcategory not found');
  }
  return publicSubCategory(sub);
}

async function update(id, changes) {
  const sub = await SubCategory.findById(id);
  if (!sub) {
    throw new ApiError(404, 'Subcategory not found');
  }
  if (changes.category !== undefined) {
    await assertCategoryExists(changes.category);
    sub.category = changes.category;
  }
  if (changes.name !== undefined) {
    sub.name = changes.name;
  }
  await sub.save(); // duplicate (category,name) -> 11000, handled centrally as 409
  return publicSubCategory(await sub.populate('category', 'name'));
}

async function remove(id) {
  const sub = await SubCategory.findById(id);
  if (!sub) {
    throw new ApiError(404, 'Subcategory not found');
  }
  const productCount = await Product.countDocuments({ subCategory: sub._id });
  if (productCount > 0) {
    throw new ApiError(409, `Cannot delete subcategory with ${productCount} related product(s)`);
  }
  await sub.deleteOne();
}

module.exports = { create, getAll, getById, update, remove };
