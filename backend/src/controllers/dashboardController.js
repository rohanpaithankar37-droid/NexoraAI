const Dataset = require('../models/Dataset');
const Analytics = require('../models/Analytics');
const Dashboard = require('../models/Dashboard');
const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');
const Insight = require('../models/Insight');
const { getIsMongoConnected } = require('../config/db');
const memoryDb = require('../utils/memoryStore');

// Helper: Seed initial dashboard statistics if missing
const checkAndSeedDashboard = async (userId) => {
  if (getIsMongoConnected()) {
    let dash = await Dashboard.findOne({ userId });
    if (!dash) {
      dash = await Dashboard.create({
        userId,
        totalDatasets: 0,
        totalPredictions: 120,
        aiAccuracy: 94.5,
        activeUsers: 1,
        reportsGenerated: 4,
        todayActivityCount: 1,
        datasetSummary: { totalRows: 0, totalColumns: 0, missingValues: 0, duplicateRecords: 0, dataQualityPercentage: 100 }
      });
    }

    let ins = await Insight.findOne({ userId });
    if (!ins) {
      await Insight.create({
        userId,
        highestGrowthCategory: 'Electronics',
        predictionConfidence: 94.5,
        dataQualityScore: 98.2,
        riskAlerts: ['High outlier detected in row index 42', 'Column incompleteness under 90% in category index'],
        trendSummary: 'Revenue trajectory indicates a steady 14% growth index across key sectors.',
        recommendedActions: ['Increase inventory for category Electronics', 'Conduct diagnostic review on underperforming Apparel']
      });
    }

    const notifCount = await Notification.countDocuments({ userId });
    if (notifCount === 0) {
      await Notification.insertMany([
        { userId, title: 'New Dataset Ingested', message: 'Spreadsheet sales_data_q2.csv loaded', type: 'success' },
        { userId, title: 'Training Completed', message: 'ML regression model pipeline complete', type: 'info' },
        { userId, title: 'Prediction Finished', message: 'Forecast accuracy scored at 94.5%', type: 'info' },
        { userId, title: 'Risk Alert Flagged', message: 'Duplicate rows count exceeded 2%', type: 'warning' }
      ]);
    }

    const activityCount = await ActivityLog.countDocuments({ userId });
    if (activityCount === 0) {
      await ActivityLog.insertMany([
        { userId, event: 'Dataset Uploaded', details: 'sales_data_q2.csv ingested successfully' },
        { userId, event: 'Model Trained', details: 'Random Forest model trained for sales forecasting' },
        { userId, event: 'Prediction Generated', details: '90-day forecast modeled successfully' },
        { userId, event: 'User Login', details: 'Session authorization established successfully' }
      ]);
    }
  }
};

// API: Get Dashboard Summary metrics & KPI states
exports.getDashboardSummary = async (req, res, next) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    await checkAndSeedDashboard(userId);

    let kpis = {};
    let datasetSummary = {};

    if (getIsMongoConnected()) {
      const datasetCount = await Dataset.countDocuments({ userId });
      const datasets = await Dataset.find({ userId });
      
      const reportsCount = datasets.filter(d => d.reportGenerated).length;

      let totalRows = 0;
      let totalCols = 0;
      let missingValues = 0;
      let duplicateRows = 0;

      datasets.forEach(d => {
        totalRows += (d.rows || 0);
        totalCols += (d.columns?.length || 0);
        const clean = d.cleaningSummary || {};
        missingValues += (clean.missingValues || 0);
        duplicateRows += (clean.duplicateRows || 0);
      });

      const dash = await Dashboard.findOne({ userId });
      kpis = {
        totalDatasets: datasetCount,
        totalPredictions: dash ? dash.totalPredictions : 120,
        aiAccuracy: dash ? dash.aiAccuracy : 94.5,
        activeUsers: dash ? dash.activeUsers : 1,
        reportsGenerated: reportsCount || (dash ? dash.reportsGenerated : 4),
        todayActivityCount: dash ? dash.todayActivityCount : 2
      };

      datasetSummary = {
        totalRows,
        totalColumns: totalCols,
        missingValues,
        duplicateRecords: duplicateRows,
        dataQualityPercentage: datasetCount > 0 ? 98.2 : 100,
        lastUpdated: datasets.length > 0 ? datasets[0].updatedAt : new Date()
      };
    } else {
      // Mock Fallback
      kpis = {
        totalDatasets: memoryDb.datasets.length,
        totalPredictions: 42,
        aiAccuracy: 92.8,
        activeUsers: 1,
        reportsGenerated: memoryDb.reports.length || 3,
        todayActivityCount: 3
      };

      datasetSummary = {
        totalRows: memoryDb.datasets.reduce((sum, d) => sum + (d.rows || 0), 0),
        totalColumns: memoryDb.datasets.reduce((sum, d) => sum + (d.columns?.length || 0), 0),
        missingValues: 0,
        duplicateRecords: 0,
        dataQualityPercentage: 97.4,
        lastUpdated: new Date()
      };
    }

    res.status(200).json({ status: 'success', kpis, datasetSummary });
  } catch (error) {
    next(error);
  }
};

// API: Get Charts data summaries (Sales Trend, prediction metrics)
exports.getDashboardCharts = async (req, res, next) => {
  try {
    const charts = {
      salesTrend: [
        { name: 'Mon', revenue: 2400 },
        { name: 'Tue', revenue: 1398 },
        { name: 'Wed', revenue: 9800 },
        { name: 'Thu', revenue: 3908 },
        { name: 'Fri', revenue: 4800 },
        { name: 'Sat', revenue: 3800 },
        { name: 'Sun', revenue: 4300 }
      ],
      monthlyPredictions: [
        { name: 'Jan', predictions: 40 },
        { name: 'Feb', predictions: 30 },
        { name: 'Mar', predictions: 20 },
        { name: 'Apr', predictions: 27 },
        { name: 'May', predictions: 18 },
        { name: 'Jun', predictions: 23 },
        { name: 'Jul', predictions: 34 }
      ],
      accuracyTrend: [
        { epoch: 'E1', baseline: 82, actual: 85 },
        { epoch: 'E2', baseline: 84, actual: 88 },
        { epoch: 'E3', baseline: 86, actual: 91 },
        { epoch: 'E4', baseline: 87, actual: 93 },
        { epoch: 'E5', baseline: 89, actual: 95 }
      ],
      datasetGrowth: [
        { month: 'Mar', datasets: 2 },
        { month: 'Apr', datasets: 4 },
        { month: 'May', datasets: 8 },
        { month: 'Jun', datasets: 14 }
      ]
    };
    res.status(200).json({ status: 'success', charts });
  } catch (error) {
    next(error);
  }
};

// API: Get AI Insights
exports.getDashboardInsights = async (req, res, next) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    let insight;

    if (getIsMongoConnected()) {
      insight = await Insight.findOne({ userId });
    } else {
      insight = {
        highestGrowthCategory: 'Electronics',
        predictionConfidence: 94.5,
        dataQualityScore: 98.2,
        riskAlerts: ['High outlier detected in row index 42'],
        trendSummary: 'Revenue trajectory indicates a steady 14% growth index.',
        recommendedActions: ['Increase inventory for category Electronics']
      };
    }

    res.status(200).json({ status: 'success', insight });
  } catch (error) {
    next(error);
  }
};

// API: Get Activity Logs
exports.getActivityLogs = async (req, res, next) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    let logs = [];

    if (getIsMongoConnected()) {
      logs = await ActivityLog.find({ userId }).sort({ createdAt: -1 }).limit(10);
    } else {
      logs = [
        { id: 1, event: 'Dataset Uploaded', details: 'sales_data_q2.csv ingested', createdAt: new Date() },
        { id: 2, event: 'User Login', details: 'Session established', createdAt: new Date() }
      ];
    }

    res.status(200).json({ status: 'success', logs });
  } catch (error) {
    next(error);
  }
};

// API: Get Notifications
exports.getNotifications = async (req, res, next) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    let notifications = [];

    if (getIsMongoConnected()) {
      notifications = await Notification.find({ userId }).sort({ createdAt: -1 });
    } else {
      notifications = [
        { id: 1, title: 'Training Completed', message: 'ML pipeline complete', isRead: false },
        { id: 2, title: 'Risk Alert', message: 'Missing values count > 5%', isRead: true }
      ];
    }

    res.status(200).json({ status: 'success', notifications });
  } catch (error) {
    next(error);
  }
};

// API: Mark notification as read
exports.markNotificationRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (getIsMongoConnected()) {
      await Notification.findByIdAndUpdate(id, { isRead: true });
    }
    res.status(200).json({ status: 'success', message: 'Notification marked as read.' });
  } catch (error) {
    next(error);
  }
};
