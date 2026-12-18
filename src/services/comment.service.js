const Comment = require('../models/comment.model');
const Product = require('../models/product.model');
const ApiError = require('../utils/ApiError');

const PAGE_SIZE = 10;

function publicComment(comment) {
  const user =
    comment.user && comment.user._id
      ? { id: comment.user._id, name: comment.user.name }
      : comment.user;

  return {
    id: comment._id,
    text: comment.text,
    user,
    createdAt: comment.createdAt,
  };
}

async function assertProductExists(productId) {
  const exists = await Product.exists({ _id: productId });
  if (!exists) {
    throw new ApiError(404, 'Product not found');
  }
}

// A logged-in user adds a comment (users may leave more than one).
async function add(productId, userId, text) {
  await assertProductExists(productId);
  const comment = await Comment.create({ product: productId, user: userId, text });
  return publicComment(await comment.populate('user', 'name'));
}

// Public, paginated list of a product's comments (10/page, newest first).
async function list(productId, { page } = {}) {
  await assertProductExists(productId);

  const current = Math.max(1, Number(page) || 1);
  const query = { product: productId };

  const [total, docs] = await Promise.all([
    Comment.countDocuments(query),
    Comment.find(query)
      .populate('user', 'name')
      .sort('-createdAt')
      .skip((current - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE),
  ]);

  return {
    data: docs.map(publicComment),
    page: current,
    pageSize: PAGE_SIZE,
    total,
    totalPages: Math.ceil(total / PAGE_SIZE),
  };
}

module.exports = { add, list };
