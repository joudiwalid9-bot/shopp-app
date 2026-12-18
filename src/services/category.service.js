const Category = require('../models/category.model');
const SubCategory = require('../models/subCategory.model');
const ApiError = require('../utils/ApiError');

function publicSubCategory(sub) {
  return { id: sub._id, name: sub.name, category: sub.category };
}

function publicCategory(cat) {
  const out = { id: cat._id, name: cat.name };
  // subCategories is a virtual; present only when populated.
  if (Array.isArray(cat.subCategories)) {
    out.subCategories = cat.subCategories.map(publicSubCategory);
  }
  return out;
}

async function create({ name }) {
  const exists = await Category.findOne({ name });
  if (exists) {
    throw new ApiError(409, 'Category already exists');
  }
  const category = await Category.create({ name });
  return publicCategory(category);
}

async function getAll() {
  const categories = await Category.find().populate('subCategories').sort('name');
  return categories.map(publicCategory);
}

async function getById(id) {
  const category = await Category.findById(id).populate('subCategories');
  if (!category) {
    throw new ApiError(404, 'Category not found');
  }
  return publicCategory(category);
}

async function update(id, { name }) {
  const category = await Category.findById(id);
  if (!category) {
    throw new ApiError(404, 'Category not found');
  }
  category.name = name;
  await category.save(); // duplicate name -> 11000, handled centrally as 409
  return publicCategory(category);
}

async function remove(id) {
  const category = await Category.findById(id);
  if (!category) {
    throw new ApiError(404, 'Category not found');
  }
  // Cascade: a category's subcategories are removed with it.
  await SubCategory.deleteMany({ category: category._id });
  await category.deleteOne();
}

module.exports = { create, getAll, getById, update, remove };
