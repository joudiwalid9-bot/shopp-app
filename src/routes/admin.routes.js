const express = require('express');

const controller = require('../controllers/dashboard.controller');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

// Everything under /api/admin requires an authenticated admin.
router.use(protect, admin);

router.get('/dashboard', controller.getDashboard);

module.exports = router;
