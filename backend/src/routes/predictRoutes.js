const express = require('express');
const router = express.Router();
const predictController = require('../controllers/predictController');
const { protect } = require('../middleware/authMiddleware');

router.post('/sales', protect, predictController.predictSales);
router.post('/segment', protect, predictController.segmentCustomers);
router.post('/anomaly', protect, predictController.detectAnomalies);

module.exports = router;
