const path = require('path');
const fs = require('fs');

const Product = require('../models/product.model');
const SubCategory = require('../models/subCategory.model');
const Order = require('../models/order.model');
const ApiError = require('../utils/ApiError');

const PAGE_SIZE = 5;
const UPLOAD_DIR = path.join(process.cwd(), 'uploads');

function publicProduct(product) {
  const subCategory =
    product.subCategory && product.subCategory._id
      ? { id: product.subCategory._id, name: product.subCategory.name, category: product.subCategory.category }
      : product.subCategory;

  return {
    id: product._id,
    name: product.name,
    description: product.description,
    size: product.size,
    price: product.price,
    image: product.image,
    stock: product.stock,
    status: product.stock > 0 ? 'available' : 'unavailable',
    ratingAverage: product.ratingAverage,
    ratingCount: product.ratingCount,
    subCategory,
  };
}

// Remove an uploaded file from disk; ignore if it is already gone.
function deleteImageFile(imageUrl) {
  if (!imageUrl) return;
  const filePath = path.join(UPLOAD_DIR, path.basename(imageUrl));
  fs.promises.unlink(filePath).catch(() => {});
}

async function assertSubCategoryExists(subCategoryId) {
  const exists = await SubCategory.exists({ _id: subCategoryId });
  if (!exists) {
    throw new ApiError(400, 'subCategory must reference an existing subcategory');
  }
}

async function create(data) {
  await assertSubCategoryExists(data.subCategory);
  const product = await Product.create(data);
  return publicProduct(await product.populate('subCategory', 'name category'));
}

// List with pagination (10/page), filtering by category or subcategory,
// and name search (case-insensitive $regex).
async function list({ page, category, subCategory, search } = {}) {
  const query = {};

  if (subCategory) {
    query.subCategory = subCategory;
  } else if (category) {
    const subs = await SubCategory.find({ category }).select('_id');
    query.subCategory = { $in: subs.map((s) => s._id) };
  }

  if (search) {
    query.name = { $regex: search, $options: 'i' };
  }

  const current = Math.max(1, Number(page) || 1);

  const [total, docs] = await Promise.all([
    Product.countDocuments(query),
    Product.find(query)
      .populate('subCategory', 'name category')
      .sort('-createdAt')
      .skip((current - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE),
  ]);

  return {
    data: docs.map(publicProduct),
    page: current,
    pageSize: PAGE_SIZE,
    total,
    totalPages: Math.ceil(total / PAGE_SIZE),
  };
}

async function getById(id) {
  const product = await Product.findById(id).populate('subCategory', 'name category');
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }
  return publicProduct(product);
}

async function update(id, changes, newImageUrl) {
  const product = await Product.findById(id);
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  if (changes.subCategory !== undefined) {
    await assertSubCategoryExists(changes.subCategory);
    product.subCategory = changes.subCategory;
  }
  ['name', 'description', 'size', 'price', 'stock'].forEach((field) => {
    if (changes[field] !== undefined) {
      product[field] = changes[field];
    }
  });

  if (newImageUrl) {
    const previousImage = product.image;
    product.image = newImageUrl;
    deleteImageFile(previousImage); // drop the replaced file
  }

  await product.save();
  return publicProduct(await product.populate('subCategory', 'name category'));
}

async function remove(id) {
  const product = await Product.findById(id);
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  // Preserve order history: a product referenced by any order can't be deleted.
  // Set its stock to 0 to make it unavailable instead.
  const referenced = await Order.exists({ 'items.product': id });
  if (referenced) {
    throw new ApiError(
      409,
      'Cannot delete a product that has orders. Set its stock to 0 to make it unavailable instead.'
    );
  }

  await product.deleteOne();
  deleteImageFile(product.image);
}

module.exports = { create, list, getById, update, remove };
