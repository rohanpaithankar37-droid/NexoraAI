const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');

router.get('/summary', protect, dashboardController.getDashboardSummary);
router.get('/charts', protect, dashboardController.getDashboardCharts);
router.get('/insights', protect, dashboardController.getDashboardInsights);
router.get('/activity-logs', protect, dashboardController.getActivityLogs);

router.get('/notifications', protect, dashboardController.getNotifications);
router.put('/notifications/:id/read', protect, dashboardController.markNotificationRead);

module.exports = router;
