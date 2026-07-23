const express = require('express');
const router = express.Router();
const healthController = require('../controllers/healthController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', healthController.getHealth);
router.get('/database', healthController.getDbHealth);
router.get('/redis', healthController.getRedisHealth);
router.get('/ai', healthController.getAIHealth);
router.get('/system-metrics', protect, healthController.getSystemMetrics);

module.exports = router;
