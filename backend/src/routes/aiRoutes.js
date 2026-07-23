const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

router.post('/chat', protect, aiController.chatCopilot);
router.get('/conversations', protect, aiController.getConversations);
router.post('/reports', protect, aiController.generateReport);

module.exports = router;
