const mongoose = require('mongoose');

const Rating = require('../models/rating.model');
const Product = require('../models/product.model');
const ApiError = require('../utils/ApiError');

// A registered user rates a product (0-5). The user's existing rating is
// updated if present; then the product's average and count are recomputed.
async function rate(productId, userId, stars) {
  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  // Upsert this user's single rating for the product.
  await Rating.findOneAndUpdate(
    { user: userId, product: productId },
    { stars },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  // Recompute the aggregate across all ratings for this product.
  const [summary] = await Rating.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    { $group: { _id: null, average: { $avg: '$stars' }, count: { $sum: 1 } } },
  ]);

  const ratingCount = summary ? summary.count : 0;
  const ratingAverage = summary ? Math.round(summary.average * 10) / 10 : 0;

  // Update only the rating fields (avoids re-validating the whole product).
  await Product.updateOne({ _id: productId }, { ratingAverage, ratingCount });

  return { product: productId, ratingAverage, ratingCount, yourRating: stars };
}

module.exports = { rate };
