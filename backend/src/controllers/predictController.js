const Dataset = require('../models/Dataset');
const AIServiceProxy = require('../services/aiServiceProxy');
const { getIsMongoConnected } = require('../config/db');
const memoryDb = require('../utils/memoryStore');
const path = require('path');

const getDatasetPath = async (datasetId) => {
  let dataset;
  if (getIsMongoConnected()) {
    dataset = await Dataset.findById(datasetId);
  } else {
    dataset = memoryDb.datasets.find(d => d.id === datasetId || d._id === datasetId) || memoryDb.datasets[0];
  }
  if (!dataset) {
    const samplePath = path.join(__dirname, '../../../sample-data/sales_data.csv');
    return { filePath: samplePath, originalName: 'sales_data.csv' };
  }
  return { filePath: dataset.filePath, originalName: dataset.fileName };
};

const updatePredictionFlag = async (datasetId) => {
  try {
    const updateData = { predictionGenerated: true };
    if (getIsMongoConnected()) {
      await Dataset.findByIdAndUpdate(datasetId, updateData);
    } else {
      const ds = memoryDb.datasets.find(d => d.id === datasetId || d._id === datasetId);
      if (ds) {
        Object.assign(ds, updateData);
      }
    }
  } catch (err) {
    console.error("Failed to update prediction flag:", err.message);
  }
};

exports.predictSales = async (req, res, next) => {
  try {
    const { datasetId, targetCol, days } = req.body;
    const { filePath, originalName } = await getDatasetPath(datasetId);

    const forecast = await AIServiceProxy.forecastSales(filePath, originalName, targetCol, days || 90);
    await updatePredictionFlag(datasetId);
    res.json(forecast);
  } catch (error) {
    next(error);
  }
};

exports.segmentCustomers = async (req, res, next) => {
  try {
    const { datasetId, clusters } = req.body;
    const { filePath, originalName } = await getDatasetPath(datasetId);

    const segmentation = await AIServiceProxy.segmentCustomers(filePath, originalName, clusters || 3);
    await updatePredictionFlag(datasetId);
    res.json(segmentation);
  } catch (error) {
    next(error);
  }
};

exports.detectAnomalies = async (req, res, next) => {
  try {
    const { datasetId, contamination } = req.body;
    const { filePath, originalName } = await getDatasetPath(datasetId);

    const anomalies = await AIServiceProxy.detectAnomalies(filePath, originalName, contamination || 0.05);
    await updatePredictionFlag(datasetId);
    res.json(anomalies);
  } catch (error) {
    next(error);
  }
};
