const Organization = require('../models/Organization');
const Workspace = require('../models/Workspace');
const Team = require('../models/Team');
const Subscription = require('../models/Subscription');
const ApiKey = require('../models/ApiKey');
const AuditLog = require('../models/AuditLog');
const { getIsMongoConnected } = require('../config/db');
const memoryDb = require('../utils/memoryStore');
const crypto = require('crypto');

// Helper: Seed SaaS configurations for logged-in user
const checkAndSeedSaaS = async (userId) => {
  if (getIsMongoConnected()) {
    const orgCount = await Organization.countDocuments({ ownerId: userId });
    if (orgCount === 0) {
      const org = await Organization.create({
        name: 'Personal Dev Tenant',
        slug: `tenant-${userId}-${Date.now().toString().slice(-4)}`,
        ownerId: userId
      });

      const ws = await Workspace.create({
        name: 'Core BI Analytics Workspace',
        organizationId: org._id,
        isDefault: true
      });

      await Team.create({
        name: 'Engineering Workspace team',
        workspaceId: ws._id,
        members: [{ userId, role: 'Organization Admin' }]
      });

      await Subscription.create({
        organizationId: org._id,
        plan: 'Starter',
        status: 'Active',
        usageLimitBytes: 100 * 1024 * 1024,
        aiRequestLimit: 250
      });

      await AuditLog.create({
        userId,
        action: 'LOGIN',
        details: 'Initial user authorization workspace established'
      });
    }
  }
};

// API: Create organization
exports.createOrganization = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Organization name is required' });

    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    const slug = name.toLowerCase().replace(/\s+/g, '-') + '-' + Date.now().toString().slice(-4);

    let org;
    if (getIsMongoConnected()) {
      org = await Organization.create({ name, slug, ownerId: userId });
      // Create default workspace
      const ws = await Workspace.create({ name: 'Default Workspace', organizationId: org._id, isDefault: true });
      await Team.create({ name: 'Default Team', workspaceId: ws._id, members: [{ userId, role: 'Organization Admin' }] });
      await Subscription.create({ organizationId: org._id, plan: 'Free' });
    } else {
      org = { id: `org-${Date.now()}`, name, slug, ownerId: userId };
    }

    res.status(201).json({ status: 'success', message: 'Organization created successfully.', organization: org });
  } catch (error) {
    next(error);
  }
};

// API: Get organizations list
exports.getOrganizations = async (req, res, next) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    await checkAndSeedSaaS(userId);

    let list = [];
    if (getIsMongoConnected()) {
      list = await Organization.find({ ownerId: userId });
    } else {
      list = [{ id: 'org-demo-1', name: 'Personal Dev Tenant', slug: 'personal-tenant', ownerId: userId }];
    }
    res.status(200).json({ status: 'success', organizations: list });
  } catch (error) {
    next(error);
  }
};

// API: Get Workspaces list
exports.getWorkspaces = async (req, res, next) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    let workspaces = [];

    if (getIsMongoConnected()) {
      const orgs = await Organization.find({ ownerId: userId });
      const orgIds = orgs.map(o => o._id);
      workspaces = await Workspace.find({ organizationId: { $in: orgIds } });
    } else {
      workspaces = [{ id: 'ws-demo-1', name: 'Core BI Analytics Workspace', isDefault: true }];
    }

    res.status(200).json({ status: 'success', workspaces });
  } catch (error) {
    next(error);
  }
};

// API: Create Workspace
exports.createWorkspace = async (req, res, next) => {
  try {
    const { name, organizationId } = req.body;
    if (!name || !organizationId) return res.status(400).json({ message: 'Workspace name and Organization ID are required' });

    let ws;
    if (getIsMongoConnected()) {
      ws = await Workspace.create({ name, organizationId });
    } else {
      ws = { id: `ws-${Date.now()}`, name, organizationId };
    }
    res.status(201).json({ status: 'success', workspace: ws });
  } catch (error) {
    next(error);
  }
};

// API: Get Teams list
exports.getTeams = async (req, res, next) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    let list = [];

    if (getIsMongoConnected()) {
      const orgs = await Organization.find({ ownerId: userId });
      const orgIds = orgs.map(o => o._id);
      const workspaces = await Workspace.find({ organizationId: { $in: orgIds } });
      const wsIds = workspaces.map(w => w._id);
      list = await Team.find({ workspaceId: { $in: wsIds } });
    } else {
      list = [{ id: 't-demo-1', name: 'Engineering Workspace team', members: [{ userId, role: 'Organization Admin' }] }];
    }
    res.status(200).json({ status: 'success', teams: list });
  } catch (error) {
    next(error);
  }
};

// API: Create Team
exports.createTeam = async (req, res, next) => {
  try {
    const { name, workspaceId } = req.body;
    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';

    let team;
    if (getIsMongoConnected()) {
      team = await Team.create({ name, workspaceId, members: [{ userId, role: 'Data Scientist' }] });
    } else {
      team = { id: `team-${Date.now()}`, name, workspaceId, members: [{ userId, role: 'Data Scientist' }] };
    }
    res.status(201).json({ status: 'success', team });
  } catch (error) {
    next(error);
  }
};

// API: Add Team Member
exports.addTeamMember = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { email, role } = req.body;

    if (getIsMongoConnected()) {
      const team = await Team.findById(id);
      if (team) {
        team.members.push({ userId: email, role: role || 'Viewer' });
        await team.save();
      }
    }
    res.status(200).json({ status: 'success', message: 'Team member added successfully.' });
  } catch (error) {
    next(error);
  }
};

// API: Get subscription tier details
exports.getSubscription = async (req, res, next) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    let sub;

    if (getIsMongoConnected()) {
      const org = await Organization.findOne({ ownerId: userId });
      if (org) {
        sub = await Subscription.findOne({ organizationId: org._id });
      }
    }

    if (!sub) {
      sub = { plan: 'Starter', usageLimitBytes: 100 * 1024 * 1024, aiRequestLimit: 250, usedStorageBytes: 124000, aiRequestsUsed: 42 };
    }

    res.status(200).json({ status: 'success', subscription: sub });
  } catch (error) {
    next(error);
  }
};

// API: Upgrade subscription tier
exports.updateSubscription = async (req, res, next) => {
  try {
    const { plan } = req.body;
    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';

    if (getIsMongoConnected()) {
      const org = await Organization.findOne({ ownerId: userId });
      if (org) {
        const limitBytes = plan === 'Professional' ? 500 * 1024 * 1024 : plan === 'Enterprise' ? 50 * 1024 * 1024 * 1024 : 100 * 1024 * 1024;
        const reqLimit = plan === 'Professional' ? 1000 : plan === 'Enterprise' ? 10000 : 250;

        await Subscription.findOneAndUpdate(
          { organizationId: org._id },
          { plan, usageLimitBytes: limitBytes, aiRequestLimit: reqLimit },
          { new: true }
        );

        await AuditLog.create({ userId, action: 'BILLING_UPGRADE', details: `Subscription plan upgraded to ${plan}` });
      }
    }

    res.status(200).json({ status: 'success', message: 'Subscription billing settings updated successfully.' });
  } catch (error) {
    next(error);
  }
};

// API: Get API keys
exports.getApiKeys = async (req, res, next) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    let list = [];

    if (getIsMongoConnected()) {
      list = await ApiKey.find({ userId });
    } else {
      list = [{ id: 1, name: 'Prod key', key: 'nx_live_******123', status: 'Active' }];
    }
    res.status(200).json({ status: 'success', apiKeys: list });
  } catch (error) {
    next(error);
  }
};

// API: Generate API key
exports.generateApiKey = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'API key description is required' });

    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    const rawKey = 'nx_live_' + crypto.randomBytes(24).toString('hex');

    let apiKey;
    if (getIsMongoConnected()) {
      const org = await Organization.findOne({ ownerId: userId }) || { _id: 'org-dummy-123' };
      apiKey = await ApiKey.create({
        userId,
        organizationId: org._id,
        name,
        key: rawKey
      });
      await AuditLog.create({ userId, action: 'KEY_GENERATE', details: `New API key generated: ${name}` });
    } else {
      apiKey = { id: `key-${Date.now()}`, name, key: rawKey, status: 'Active' };
    }

    res.status(201).json({ status: 'success', apiKey });
  } catch (error) {
    next(error);
  }
};

// API: Revoke API key
exports.revokeApiKey = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (getIsMongoConnected()) {
      await ApiKey.findByIdAndDelete(id);
    }
    res.status(200).json({ status: 'success', message: 'API key revoked and deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// API: Get Audit logs
exports.getAuditLogs = async (req, res, next) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    let logs = [];

    if (getIsMongoConnected()) {
      logs = await AuditLog.find({ userId }).sort({ createdAt: -1 }).limit(20);
    } else {
      logs = [{ id: 1, action: 'LOGIN', details: 'Core initial workspace seeded', createdAt: new Date() }];
    }

    res.status(200).json({ status: 'success', logs });
  } catch (error) {
    next(error);
  }
};
