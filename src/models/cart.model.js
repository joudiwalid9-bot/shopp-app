const mongoose = require('mongoose');

// A line in the cart. name/price/image are snapshotted from the product at
// the time it is added, so the cart is stable if the product later changes.
const cartItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    image: { type: String },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    size: {
      type: String,
      enum: ['XS', 'S', 'M', 'L', 'XL'],
      required: true,
    },
  },
  { _id: true }
);

// One cart per user.
const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    items: [cartItemSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Cart', cartSchema);
