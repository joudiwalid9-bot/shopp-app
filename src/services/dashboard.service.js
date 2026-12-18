const Order = require('../models/order.model');

// Cancelled/rejected orders don't count as sales.
const EXCLUDED = ['cancelled', 'rejected'];

async function getStats() {
  // Total sales + number of counted (paid) orders.
  const [totals] = await Order.aggregate([
    { $match: { status: { $nin: EXCLUDED } } },
    { $group: { _id: null, totalSales: { $sum: '$totalPrice' }, paidOrders: { $sum: 1 } } },
  ]);

  const totalOrders = await Order.countDocuments({});

  // Top-selling products: unwind order items, group by product, sum quantity,
  // sort by units sold. This is the data the frontend chart renders.
  const topSellingProducts = await Order.aggregate([
    { $match: { status: { $nin: EXCLUDED } } },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.product',
        name: { $first: '$items.name' },
        unitsSold: { $sum: '$items.quantity' },
        revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
      },
    },
    { $sort: { unitsSold: -1 } },
    { $limit: 5 },
    {
      $project: {
        _id: 0,
        productId: '$_id',
        name: 1,
        unitsSold: 1,
        revenue: { $round: ['$revenue', 2] },
      },
    },
  ]);

  return {
    totalSales: totals ? Math.round(totals.totalSales * 100) / 100 : 0,
    totalOrders,
    paidOrders: totals ? totals.paidOrders : 0,
    topSellingProducts,
  };
}

module.exports = { getStats };
