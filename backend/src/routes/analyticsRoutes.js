const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

router.post('/run', protect, analyticsController.runAnalytics);
router.get('/:datasetId', protect, analyticsController.getAnalytics);
router.get('/summary/:datasetId', protect, analyticsController.getAnalyticsSummary);
router.get('/charts/:datasetId', protect, analyticsController.getAnalyticsCharts);
router.get('/quality/:datasetId', protect, analyticsController.getAnalyticsQuality);

module.exports = router;
