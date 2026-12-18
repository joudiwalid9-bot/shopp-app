const Cart = require('../models/cart.model');
const Product = require('../models/product.model');
const ApiError = require('../utils/ApiError');

function cartItem(item) {
  return {
    id: item._id,
    product: item.product,
    name: item.name,
    price: item.price,
    image: item.image,
    quantity: item.quantity,
    size: item.size,
  };
}

function shapeCart(cart) {
  const items = cart ? cart.items.map(cartItem) : [];
  const totalPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  return {
    items,
    totalPrice: Math.round(totalPrice * 100) / 100,
    count: items.length,
  };
}

async function get(userId) {
  const cart = await Cart.findOne({ user: userId });
  return shapeCart(cart);
}

async function add(userId, { product, quantity, size }) {
  const qty = quantity === undefined ? 1 : quantity;

  const found = await Product.findById(product);
  if (!found) {
    throw new ApiError(404, 'Product not found');
  }
  if (found.stock <= 0) {
    throw new ApiError(409, 'Product is out of stock');
  }

  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = new Cart({ user: userId, items: [] });
  }

  // Same product + same size => merge into one line and bump quantity.
  const existing = cart.items.find(
    (i) => i.product.toString() === product && i.size === size
  );

  if (existing) {
    existing.quantity += qty;
  } else {
    cart.items.push({
      product: found._id,
      name: found.name,
      price: found.price,
      image: found.image,
      quantity: qty,
      size,
    });
  }

  await cart.save();
  return shapeCart(cart);
}

async function clear(userId) {
  await Cart.updateOne({ user: userId }, { $set: { items: [] } }, { upsert: true });
  return get(userId);
}

module.exports = { get, add, clear };
