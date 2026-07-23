const express = require('express');
const router = express.Router();
const collaborationController = require('../controllers/collaborationController');
const { protect } = require('../middleware/authMiddleware');

// Comments routes
router.post('/comments', protect, collaborationController.createComment);
router.get('/comments/:targetId', protect, collaborationController.getComments);

// Tasks routes
router.post('/tasks', protect, collaborationController.createTask);
router.get('/tasks', protect, collaborationController.getTasks);
router.put('/tasks/:id', protect, collaborationController.updateTask);

// Workflows routes
router.post('/workflows', protect, collaborationController.createWorkflowRule);
router.get('/workflows', protect, collaborationController.getWorkflowRules);

module.exports = router;
