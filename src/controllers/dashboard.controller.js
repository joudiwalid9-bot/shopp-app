const dashboardService = require('../services/dashboard.service');

// GET /api/admin/dashboard  (admin only)
async function getDashboard(req, res, next) {
  try {
    return res.json(await dashboardService.getStats());
  } catch (err) {
    return next(err);
  }
}

module.exports = { getDashboard };
