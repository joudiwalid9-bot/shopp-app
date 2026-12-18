const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    size: {
      type: String,
      required: [true, 'Size is required'],
      enum: ['XS', 'S', 'M', 'L', 'XL'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price must be >= 0'],
    },
    // Units in stock. A product with stock 0 is considered "unavailable"
    // (status is derived from this) and cannot be ordered.
    stock: {
      type: Number,
      default: 0,
      min: [0, 'Stock must be >= 0'],
    },
    // URL/path of the uploaded photo, e.g. "/uploads/169....png".
    image: {
      type: String,
      required: [true, 'Image is required'],
    },
    // Denormalized rating summary, recomputed from the Rating collection.
    ratingAverage: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    ratingCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    // Many-to-one: each product belongs to exactly one subcategory.
    subCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SubCategory',
      required: [true, 'Subcategory is required'],
      index: true,
    },
  },
  { timestamps: true }
);

// Text index on name (supports $text search); $regex search is also used
// for partial/substring matching in the service.
productSchema.index({ name: 'text' });

module.exports = mongoose.model('Product', productSchema);
