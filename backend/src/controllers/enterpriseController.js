const Integration = require('../models/Integration');
const NotificationToken = require('../models/NotificationToken');
const { getIsMongoConnected } = require('../config/db');
const memoryDb = require('../utils/memoryStore');

// Helper: Seed default integrations configurations
const checkAndSeedIntegrations = async (userId) => {
  if (getIsMongoConnected()) {
    const intCount = await Integration.countDocuments({ userId });
    if (intCount === 0) {
      await Integration.insertMany([
        { userId, name: 'Google Drive', status: 'Connected', lastSyncedAt: new Date() },
        { userId, name: 'Slack Workspace', status: 'Connected', lastSyncedAt: new Date() },
        { userId, name: 'Jira Software', status: 'Disconnected' },
        { userId, name: 'GitHub Actions', status: 'Connected', lastSyncedAt: new Date() }
      ]);
    }
  }
};

// API: Get integrations list
exports.getIntegrations = async (req, res, next) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    await checkAndSeedIntegrations(userId);

    let list = [];
    if (getIsMongoConnected()) {
      list = await Integration.find({ userId });
    } else {
      list = [
        { id: 1, name: 'Google Drive', status: 'Connected', lastSyncedAt: new Date() },
        { id: 2, name: 'Slack Workspace', status: 'Connected' }
      ];
    }
    res.status(200).json({ status: 'success', integrations: list });
  } catch (error) {
    next(error);
  }
};

// API: Toggle integration connection state
exports.toggleIntegration = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    let updated;
    if (getIsMongoConnected()) {
      updated = await Integration.findByIdAndUpdate(id, { status, lastSyncedAt: status === 'Connected' ? new Date() : null }, { new: true });
    } else {
      updated = { id, status };
    }
    res.status(200).json({ status: 'success', integration: updated });
  } catch (error) {
    next(error);
  }
};

// API: Get CEO/Executive Dashboard metrics
exports.getExecutiveDashboard = (req, res, next) => {
  res.status(200).json({
    status: 'success',
    metrics: {
      totalRevenueUsd: 142400,
      monthlyGrowthPercent: 14.2,
      activeOrganizations: 4,
      activeUsers: 1480,
      aiRequestsProcessed: 12892,
      averageModelAccuracyPercent: 95.8,
      infrastructureCostUsd: 1480,
      securityScorePercent: 94
    }
  });
};

// API: Register push token
exports.registerPushToken = async (req, res, next) => {
  try {
    const { token, deviceType } = req.body;
    if (!token) return res.status(400).json({ message: 'Token parameter is required' });

    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';

    let registered;
    if (getIsMongoConnected()) {
      registered = await NotificationToken.findOneAndUpdate(
        { userId, token },
        { deviceType },
        { upsert: true, new: true }
      );
    } else {
      registered = { userId, token, deviceType };
    }

    res.status(201).json({ status: 'success', message: 'FCM push token registered successfully.', token: registered });
  } catch (error) {
    next(error);
  }
};
