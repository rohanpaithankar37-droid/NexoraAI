const Dataset = require('../models/Dataset');
const Analytics = require('../models/Analytics');
const AIServiceProxy = require('../services/aiServiceProxy');
const { getIsMongoConnected } = require('../config/db');
const memoryDb = require('../utils/memoryStore');

// API: Run clean EDA analytics pipeline on dataset file
exports.runAnalytics = async (req, res, next) => {
  try {
    const { datasetId } = req.body;
    if (!datasetId) {
      return res.status(400).json({ message: 'Dataset identifier is required' });
    }

    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    let dataset;

    if (getIsMongoConnected()) {
      dataset = await Dataset.findById(datasetId);
    } else {
      dataset = memoryDb.datasets.find(d => d.id === datasetId || d._id === datasetId);
    }

    if (!dataset) {
      return res.status(404).json({ message: 'Dataset not found.' });
    }

    const filePath = dataset.storagePath || dataset.filePath;
    const fileName = dataset.originalFileName || dataset.fileName;

    // Call Python FastAPI service proxy
    const aiResult = await AIServiceProxy.sendFileForCleanAndEDA(filePath, fileName);

    const eda = aiResult.eda || {};
    const cleaningInfo = aiResult.cleaning_info || {};

    const analyticsObj = {
      datasetId,
      userId,
      executiveSummary: eda.executive_summary || {},
      recommendations: eda.recommendations || [],
      stats: eda.stats || {},
      correlation: eda.correlation || {},
      chartRecommendations: eda.chart_recommendations || [],
      qualityReport: eda.quality_report || {},
      businessInsights: {
        insights: eda.insights || [],
        outliers: eda.outliers_details || {}
      },
      chartsData: eda.chart_recommendations || []
    };

    let savedAnalytics;
    if (getIsMongoConnected()) {
      // Upsert analytics report
      savedAnalytics = await Analytics.findOneAndUpdate(
        { datasetId },
        analyticsObj,
        { upsert: true, new: true }
      );

      // Update dataset status
      await Dataset.findByIdAndUpdate(datasetId, {
        status: 'Analyzed',
        analysisCompleted: true,
        cleaningSummary: cleaningInfo,
        edaData: eda
      });
    } else {
      const existingIdx = memoryDb.analytics.findIndex(a => a.datasetId === datasetId);
      savedAnalytics = { id: `an-${Date.now()}`, ...analyticsObj, createdAt: new Date(), updatedAt: new Date() };
      
      if (existingIdx !== -1) {
        memoryDb.analytics[existingIdx] = savedAnalytics;
      } else {
        memoryDb.analytics.push(savedAnalytics);
      }

      // Update mock dataset status
      const dsIdx = memoryDb.datasets.findIndex(d => d.id === datasetId || d._id === datasetId);
      if (dsIdx !== -1) {
        memoryDb.datasets[dsIdx].status = 'Analyzed';
        memoryDb.datasets[dsIdx].analysisCompleted = true;
        memoryDb.datasets[dsIdx].cleaningSummary = cleaningInfo;
        memoryDb.datasets[dsIdx].edaData = eda;
      }
    }

    res.status(200).json({
      status: 'success',
      message: 'AI clean and EDA analytics engine run completed successfully.',
      analytics: savedAnalytics
    });
  } catch (error) {
    next(error);
  }
};

// API: Fetch complete analytics report for a dataset
exports.getAnalytics = async (req, res, next) => {
  try {
    const { datasetId } = req.params;
    let analytics;

    if (getIsMongoConnected()) {
      analytics = await Analytics.findOne({ datasetId });
    } else {
      analytics = memoryDb.analytics.find(a => a.datasetId === datasetId);
    }

    if (!analytics) {
      return res.status(404).json({ message: 'Analytics report not found. Run pipeline first.' });
    }

    res.status(200).json({ status: 'success', analytics });
  } catch (error) {
    next(error);
  }
};

// API: Fetch executive summary
exports.getAnalyticsSummary = async (req, res, next) => {
  try {
    const { datasetId } = req.params;
    let analytics;

    if (getIsMongoConnected()) {
      analytics = await Analytics.findOne({ datasetId }).select('executiveSummary recommendations');
    } else {
      const full = memoryDb.analytics.find(a => a.datasetId === datasetId);
      if (full) {
        analytics = { executiveSummary: full.executiveSummary, recommendations: full.recommendations };
      }
    }

    if (!analytics) {
      return res.status(404).json({ message: 'Summary not found.' });
    }

    res.status(200).json({ status: 'success', summary: analytics });
  } catch (error) {
    next(error);
  }
};

// API: Fetch visualization recommendations
exports.getAnalyticsCharts = async (req, res, next) => {
  try {
    const { datasetId } = req.params;
    let analytics;

    if (getIsMongoConnected()) {
      analytics = await Analytics.findOne({ datasetId }).select('chartRecommendations chartsData');
    } else {
      const full = memoryDb.analytics.find(a => a.datasetId === datasetId);
      if (full) {
        analytics = { chartRecommendations: full.chartRecommendations, chartsData: full.chartsData };
      }
    }

    if (!analytics) {
      return res.status(404).json({ message: 'Charts recommendations not found.' });
    }

    res.status(200).json({ status: 'success', charts: analytics });
  } catch (error) {
    next(error);
  }
};

// API: Fetch quality scores
exports.getAnalyticsQuality = async (req, res, next) => {
  try {
    const { datasetId } = req.params;
    let analytics;

    if (getIsMongoConnected()) {
      analytics = await Analytics.findOne({ datasetId }).select('qualityReport');
    } else {
      const full = memoryDb.analytics.find(a => a.datasetId === datasetId);
      if (full) {
        analytics = { qualityReport: full.qualityReport };
      }
    }

    if (!analytics) {
      return res.status(404).json({ message: 'Quality report not found.' });
    }

    res.status(200).json({ status: 'success', quality: analytics });
  } catch (error) {
    next(error);
  }
};
