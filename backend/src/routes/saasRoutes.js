const express = require('express');
const router = express.Router();
const saasController = require('../controllers/saasController');
const { protect } = require('../middleware/authMiddleware');

// Orgs and workspaces
router.post('/orgs', protect, saasController.createOrganization);
router.get('/orgs', protect, saasController.getOrganizations);
router.get('/workspaces', protect, saasController.getWorkspaces);
router.post('/workspaces', protect, saasController.createWorkspace);

// Teams management
router.get('/teams', protect, saasController.getTeams);
router.post('/teams', protect, saasController.createTeam);
router.post('/teams/:id/members', protect, saasController.addTeamMember);

// Billing subscription
router.get('/billing/subscription', protect, saasController.getSubscription);
router.put('/billing/subscription', protect, saasController.updateSubscription);

// API Keys
router.get('/apikeys', protect, saasController.getApiKeys);
router.post('/apikeys', protect, saasController.generateApiKey);
router.delete('/apikeys/:id', protect, saasController.revokeApiKey);

// Audit logs
router.get('/audit-logs', protect, saasController.getAuditLogs);

module.exports = router;
