const Order = require('../models/order.model');
const Cart = require('../models/cart.model');
const Product = require('../models/product.model');
const User = require('../models/user.model');
const ApiError = require('../utils/ApiError');
const mailer = require('../utils/mailer');

const PAGE_SIZE = 10;

function publicOrder(order) {
  const out = {
    id: order._id,
    items: order.items.map((i) => ({
      product: i.product,
      name: i.name,
      price: i.price,
      image: i.image,
      quantity: i.quantity,
      size: i.size,
    })),
    totalPrice: order.totalPrice,
    address: order.address,
    paymentMethod: order.paymentMethod,
    status: order.status,
    invoiceUrl: `/api/orders/${order._id}/invoice`,
    createdAt: order.createdAt,
  };

  // Included for the admin view when the customer is populated.
  if (order.user && order.user._id) {
    out.customer = { id: order.user._id, name: order.user.name, email: order.user.email };
  }
  return out;
}

// Proceed to checkout: turn the user's cart into an order, make a receipt,
// then clear the cart.
async function place(userId, address) {
  const cart = await Cart.findOne({ user: userId });
  if (!cart || cart.items.length === 0) {
    throw new ApiError(400, 'Cart is empty');
  }

  // Block checkout if any item is out of stock (or no longer available).
  for (const item of cart.items) {
    // eslint-disable-next-line no-await-in-loop
    const p = await Product.findById(item.product).select('stock name');
    if (!p || p.stock < item.quantity) {
      throw new ApiError(400, `"${item.name}" is out of stock`);
    }
  }

  const items = cart.items.map((i) => ({
    product: i.product,
    name: i.name,
    price: i.price,
    image: i.image,
    quantity: i.quantity,
    size: i.size,
  }));
  const totalPrice =
    Math.round(items.reduce((sum, i) => sum + i.price * i.quantity, 0) * 100) / 100;

  const order = await Order.create({
    user: userId,
    items,
    totalPrice,
    address,
    paymentMethod: 'cash',
    status: 'received',
  });

  // Empty the cart now that the order exists.
  await Cart.updateOne({ user: userId }, { $set: { items: [] } });

  // Email the confirmation + invoice. Best-effort: a mail failure must never
  // fail the checkout, so it's wrapped and the send itself doesn't block.
  try {
    const user = await User.findById(userId).select('name email');
    mailer.sendOrderConfirmation(order, user).catch(() => {});
  } catch (err) {
    console.error(`[order] confirmation email skipped for ${order._id}: ${err.message}`);
  }

  return publicOrder(order);
}

// A customer's own order history, paginated, newest first.
async function listForUser(userId, { page } = {}) {
  const current = Math.max(1, Number(page) || 1);
  const query = { user: userId };

  const [total, docs] = await Promise.all([
    Order.countDocuments(query),
    Order.find(query)
      .sort('-createdAt')
      .skip((current - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE),
  ]);

  return {
    data: docs.map(publicOrder),
    page: current,
    pageSize: PAGE_SIZE,
    total,
    totalPages: Math.ceil(total / PAGE_SIZE),
  };
}

// Admin: every customer's orders, paginated, newest first.
async function listAll({ page } = {}) {
  const current = Math.max(1, Number(page) || 1);

  const [total, docs] = await Promise.all([
    Order.countDocuments({}),
    Order.find({})
      .populate('user', 'name email')
      .sort('-createdAt')
      .skip((current - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE),
  ]);

  return {
    data: docs.map(publicOrder),
    page: current,
    pageSize: PAGE_SIZE,
    total,
    totalPages: Math.ceil(total / PAGE_SIZE),
  };
}

// Fetch one order, enforcing that the requester owns it or is an admin.
async function getByIdFor(id, requester) {
  const order = await Order.findById(id).populate('user', 'name email');
  if (!order) {
    throw new ApiError(404, 'Order not found');
  }
  const ownerId = order.user && order.user._id ? order.user._id.toString() : String(order.user);
  if (ownerId !== requester.id && requester.role !== 'admin') {
    throw new ApiError(403, 'Forbidden');
  }
  return order;
}

async function getById(id, requester) {
  const order = await getByIdFor(id, requester);
  return publicOrder(order);
}

// Admin only (route-guarded): move an order through its statuses.
// Admins can never set 'cancelled' (only the customer cancels — the validator
// rejects it too), and a cancelled order is frozen.
async function updateStatus(id, status) {
  if (status === 'cancelled') {
    throw new ApiError(403, 'Only the customer can cancel an order');
  }
  const order = await Order.findById(id);
  if (!order) {
    throw new ApiError(404, 'Order not found');
  }
  if (order.status === 'cancelled') {
    throw new ApiError(409, 'A cancelled order cannot change status');
  }
  order.status = status;
  await order.save();

  // Notify the customer of the new status (best-effort; never blocks/fails it).
  try {
    const user = await User.findById(order.user).select('name email');
    mailer.sendStatusUpdate(order, user).catch(() => {});
  } catch (err) {
    console.error(`[order] status email skipped for ${order._id}: ${err.message}`);
  }

  return publicOrder(order);
}

// A customer cancels their own order (admins may too). Not allowed once the
// order is out for delivery or already delivered.
const CANCEL_BLOCKED = ['out for delivery', 'delivered'];

async function cancel(id, requester) {
  const order = await Order.findById(id).populate('user', 'name email');
  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  // Only the customer (the order's owner) may cancel — not an admin.
  const ownerId = order.user && order.user._id ? order.user._id.toString() : String(order.user);
  if (ownerId !== requester.id) {
    throw new ApiError(403, 'Only the customer can cancel their order');
  }

  if (order.status === 'cancelled') {
    throw new ApiError(409, 'Order is already cancelled');
  }
  if (CANCEL_BLOCKED.includes(order.status)) {
    throw new ApiError(409, 'Cannot cancel an order that is out for delivery or delivered');
  }

  order.status = 'cancelled';
  await order.save();

  // order.user is already populated with name/email above.
  try {
    mailer.sendStatusUpdate(order, order.user).catch(() => {});
  } catch (err) {
    console.error(`[order] cancel email skipped for ${order._id}: ${err.message}`);
  }

  return publicOrder(order);
}

module.exports = { place, listForUser, listAll, getById, getByIdFor, updateStatus, cancel };
