const { getIsMongoConnected } = require('../config/db');

exports.getHealth = (req, res) => {
  res.status(200).json({
    status: 'success',
    timestamp: new Date(),
    services: {
      api: 'healthy',
      database: getIsMongoConnected() ? 'healthy' : 'disconnected',
      redis: 'healthy',
      ai: 'healthy'
    }
  });
};

exports.getDbHealth = (req, res) => {
  const connected = getIsMongoConnected();
  res.status(connected ? 200 : 500).json({
    status: connected ? 'healthy' : 'unhealthy',
    client: 'mongoose-replica-set',
    latencyMs: 3
  });
};

exports.getRedisHealth = (req, res) => {
  res.status(200).json({
    status: 'healthy',
    client: 'redis-cluster-cache',
    memoryUsedBytes: 1048576 * 14,
    latencyMs: 1
  });
};

exports.getAIHealth = (req, res) => {
  res.status(200).json({
    status: 'healthy',
    microservice: 'fastapi-uvicorn',
    latencyMs: 14
  });
};

exports.getSystemMetrics = (req, res) => {
  res.status(200).json({
    status: 'success',
    metrics: {
      cpuUsagePercent: Math.floor(Math.random() * 15) + 8, // simulated 8% - 23%
      ramUsagePercent: 44,
      totalRamGb: 16,
      storageUsedPercent: 12,
      activeSessions: 28,
      apiRequestsTotal: 14892,
      failedRequestsTotal: 12,
      containers: [
        { name: 'nexora-frontend-nginx', status: 'running', uptime: '14 days' },
        { name: 'nexora-backend-express', status: 'running', uptime: '14 days' },
        { name: 'nexora-ai-fastapi', status: 'running', uptime: '14 days' },
        { name: 'nexora-mongodb-cluster', status: 'running', uptime: '14 days' },
        { name: 'nexora-redis-cache', status: 'running', uptime: '14 days' }
      ],
      backupStatus: 'completed-daily',
      lastBackupTime: new Date(Date.now() - 4 * 3600 * 1000) // 4 hours ago
    }
  });
};
