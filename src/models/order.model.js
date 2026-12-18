const mongoose = require('mongoose');

const ORDER_STATUSES = [
  'received',
  'preparing',
  'out for delivery',
  'delivered',
  'rejected',
  'cancelled',
];

// Line snapshot taken from the cart at checkout time.
const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    image: { type: String },
    quantity: { type: Number, required: true, min: 1 },
    size: { type: String, required: true },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: [(v) => v.length > 0, 'Order must have at least one item'],
    },
    totalPrice: { type: Number, required: true, min: 0 },
    address: { type: String, required: [true, 'Address is required'], trim: true },
    paymentMethod: { type: String, enum: ['cash'], default: 'cash' },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'received',
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
module.exports.ORDER_STATUSES = ORDER_STATUSES;
