const express = require('express');
const router = express.Router();
const agentController = require('../controllers/agentController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, agentController.getAgents);
router.put('/:id/toggle', protect, agentController.toggleAgent);
router.get('/workflows', protect, agentController.getWorkflowRuns);
router.post('/workflows', protect, agentController.createWorkflowRun);
router.get('/recommendations', protect, agentController.getRecommendations);

module.exports = router;
