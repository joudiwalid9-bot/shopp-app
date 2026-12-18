const orderService = require('../services/order.service');
const { streamReceipt } = require('../utils/receipt');

// POST /api/orders  (registered user) — checkout the cart
async function place(req, res, next) {
  try {
    return res.status(201).json(await orderService.place(req.user.id, req.body.address));
  } catch (err) {
    return next(err);
  }
}

// GET /api/orders/mine  (registered user) — own order history, paginated
async function myOrders(req, res, next) {
  try {
    return res.json(await orderService.listForUser(req.user.id, { page: req.query.page }));
  } catch (err) {
    return next(err);
  }
}

// GET /api/orders/admin  (admin) — all customers' orders, paginated
async function allOrders(req, res, next) {
  try {
    return res.json(await orderService.listAll({ page: req.query.page }));
  } catch (err) {
    return next(err);
  }
}

// GET /api/orders/:id  (owner or admin)
async function getOne(req, res, next) {
  try {
    return res.json(await orderService.getById(req.params.id, req.user));
  } catch (err) {
    return next(err);
  }
}

// GET /api/orders/:id/invoice  (owner or admin) — streams a PDF
async function invoice(req, res, next) {
  try {
    // getByIdFor enforces owner-or-admin access and 404s unknown orders.
    const order = await orderService.getByIdFor(req.params.id, req.user);
    return streamReceipt(order, order.user, res);
  } catch (err) {
    return next(err);
  }
}

// PATCH /api/orders/:id/status  (admin) — update the order status
async function updateStatus(req, res, next) {
  try {
    return res.json(await orderService.updateStatus(req.params.id, req.body.status));
  } catch (err) {
    return next(err);
  }
}

// PATCH /api/orders/:id/cancel  (owner or admin) — cancel the order
async function cancel(req, res, next) {
  try {
    return res.json(await orderService.cancel(req.params.id, req.user));
  } catch (err) {
    return next(err);
  }
}

module.exports = { place, myOrders, allOrders, getOne, invoice, updateStatus, cancel };
