const express = require('express');
const router = express.Router();
const securityController = require('../controllers/securityController');
const { protect } = require('../middleware/authMiddleware');

router.get('/sessions', protect, securityController.getSessions);
router.delete('/sessions/:id', protect, securityController.revokeSession);
router.get('/alerts', protect, securityController.getAlerts);
router.get('/compliance', protect, securityController.getComplianceChecklist);

module.exports = router;
