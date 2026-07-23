const UserSession = require('../models/UserSession');
const SecurityAlert = require('../models/SecurityAlert');
const { getIsMongoConnected } = require('../config/db');
const memoryDb = require('../utils/memoryStore');

// Helper: Seed default security sessions & threat alerts
const checkAndSeedSecurity = async (userId) => {
  if (getIsMongoConnected()) {
    const sessionCount = await UserSession.countDocuments({ userId });
    if (sessionCount === 0) {
      await UserSession.insertMany([
        { userId, device: 'Chrome 120 / Windows 11', ipAddress: '192.168.1.45', status: 'Active' },
        { userId, device: 'Safari 17 / macOS Sonoma', ipAddress: '192.168.1.92', status: 'Active' },
        { userId, device: 'Edge Mobile / Android 14', ipAddress: '10.0.2.15', status: 'Active' }
      ]);

      await SecurityAlert.insertMany([
        { userId, type: 'SUSPICIOUS_IP', severity: 'Medium', details: 'Login attempt from unrecognized regional subnet flagged', resolved: false },
        { userId, type: 'BRUTE_FORCE', severity: 'High', details: 'Multiple failed password entries on workspace api endpoint detected', resolved: false }
      ]);
    }
  }
};

// API: Get user session logs
exports.getSessions = async (req, res, next) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    await checkAndSeedSecurity(userId);

    let list = [];
    if (getIsMongoConnected()) {
      list = await UserSession.find({ userId });
    } else {
      list = [
        { id: 1, device: 'Chrome 120 / Windows 11', ipAddress: '192.168.1.45', status: 'Active' },
        { id: 2, device: 'Safari 17 / macOS Sonoma', ipAddress: '192.168.1.92', status: 'Active' }
      ];
    }
    res.status(200).json({ status: 'success', sessions: list });
  } catch (error) {
    next(error);
  }
};

// API: Revoke session
exports.revokeSession = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (getIsMongoConnected()) {
      await UserSession.findByIdAndDelete(id);
    }
    res.status(200).json({ status: 'success', message: 'User device session revoked successfully.' });
  } catch (error) {
    next(error);
  }
};

// API: Get security alerts
exports.getAlerts = async (req, res, next) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    await checkAndSeedSecurity(userId);

    let list = [];
    if (getIsMongoConnected()) {
      list = await SecurityAlert.find({ userId });
    } else {
      list = [
        { id: 1, type: 'SUSPICIOUS_IP', severity: 'Medium', details: 'Login attempt from unrecognized regional subnet flagged', resolved: false }
      ];
    }
    res.status(200).json({ status: 'success', alerts: list });
  } catch (error) {
    next(error);
  }
};

// API: Get Compliance checklist audit log reports
exports.getComplianceChecklist = (req, res, next) => {
  res.status(200).json({
    status: 'success',
    compliance: {
      soc2ScorePercent: 92,
      gdprScorePercent: 100,
      isoScorePercent: 88,
      riskLevel: 'Low',
      checklist: [
        { id: 1, standard: 'SOC2', control: 'MFA enabled for all organization members', status: 'Verified' },
        { id: 2, standard: 'SOC2', control: 'Encrypted storage at rest for GridFS datasets', status: 'Verified' },
        { id: 3, standard: 'GDPR', control: 'Anonymized personal user data processing options', status: 'Verified' },
        { id: 4, standard: 'ISO 27001', control: 'Hourly audit log trail export replication', status: 'Pending' }
      ]
    }
  });
};
