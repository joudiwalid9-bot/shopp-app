const Wishlist = require('../models/wishlist.model');
const Product = require('../models/product.model');
const ApiError = require('../utils/ApiError');

// Product data for the wishlist: everything EXCEPT description and size.
function wishlistProduct(product) {
  const subCategory =
    product.subCategory && product.subCategory._id
      ? { id: product.subCategory._id, name: product.subCategory.name, category: product.subCategory.category }
      : product.subCategory;

  return {
    id: product._id,
    name: product.name,
    price: product.price,
    image: product.image,
    ratingAverage: product.ratingAverage,
    ratingCount: product.ratingCount,
    subCategory,
  };
}

async function get(userId) {
  const wishlist = await Wishlist.findOne({ user: userId }).populate({
    path: 'products',
    populate: { path: 'subCategory', select: 'name category' },
  });

  // filter(Boolean) drops any product that was deleted after being added.
  const products = wishlist ? wishlist.products.filter(Boolean).map(wishlistProduct) : [];
  return { products, count: products.length };
}

async function add(userId, productId) {
  const exists = await Product.exists({ _id: productId });
  if (!exists) {
    throw new ApiError(404, 'Product not found');
  }

  // $addToSet prevents duplicates; upsert creates the wishlist on first add.
  await Wishlist.updateOne(
    { user: userId },
    { $addToSet: { products: productId } },
    { upsert: true }
  );

  return get(userId);
}

async function remove(userId, productId) {
  await Wishlist.updateOne({ user: userId }, { $pull: { products: productId } });
  return get(userId);
}

module.exports = { get, add, remove };
