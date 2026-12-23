const express = require('express');
const router = express.Router();
const revenueForecastController = require('../controllers/revenueForecastController');
const { protect, authorize } = require('../middleware/auth');

// Protect all routes — owner only
router.use(protect);
router.use(authorize('owner'));

// Full forecast with user inputs
router.get('/forecast', revenueForecastController.getForecast);

// Lightweight overview for embedding
router.get('/overview', revenueForecastController.getRevenueOverview);

module.exports = router;
