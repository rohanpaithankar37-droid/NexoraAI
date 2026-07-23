const express = require('express');
const router = express.Router();
const enterpriseController = require('../controllers/enterpriseController');
const { protect } = require('../middleware/authMiddleware');

router.get('/integrations', protect, enterpriseController.getIntegrations);
router.put('/integrations/:id', protect, enterpriseController.toggleIntegration);
router.get('/executive-dashboard', protect, enterpriseController.getExecutiveDashboard);
router.post('/notifications/token', protect, enterpriseController.registerPushToken);

module.exports = router;
