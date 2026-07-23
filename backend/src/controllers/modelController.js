const Dataset = require('../models/Dataset');
const Model = require('../models/Model');
const ModelVersion = require('../models/ModelVersion');
const TrainingHistory = require('../models/TrainingHistory');
const Prediction = require('../models/Prediction');
const { getIsMongoConnected } = require('../config/db');
const memoryDb = require('../utils/memoryStore');
const fs = require('fs');
const XLSX = require('xlsx');

// Helper: Seed initial AutoML history for demo ease
const checkAndSeedAutoML = async (userId) => {
  if (getIsMongoConnected()) {
    const historyCount = await TrainingHistory.countDocuments({ userId });
    if (historyCount === 0) {
      // Seed some demo historical trainings
      const dummyDataset = await Dataset.findOne({ userId }) || { _id: 'ds-dummy-123', datasetName: 'sales_data_q2.csv' };
      const datasetId = dummyDataset._id;
      const datasetName = dummyDataset.datasetName || dummyDataset.fileName;

      const histories = [
        { userId, datasetId, datasetName, algorithm: 'Random Forest', targetColumn: 'revenue', status: 'Success', durationSeconds: 4.5, metrics: { r2Score: 0.94, mae: 145.2, rmse: 210.5 } },
        { userId, datasetId, datasetName, algorithm: 'XGBoost', targetColumn: 'revenue', status: 'Success', durationSeconds: 6.2, metrics: { r2Score: 0.96, mae: 110.8, rmse: 172.4 } },
        { userId, datasetId, datasetName, algorithm: 'Decision Tree', targetColumn: 'revenue', status: 'Success', durationSeconds: 2.1, metrics: { r2Score: 0.88, mae: 210.4, rmse: 312.9 } }
      ];

      await TrainingHistory.insertMany(histories);

      await Model.insertMany([
        { userId, datasetId, modelName: 'RF_Regressor_v1', algorithm: 'Random Forest', type: 'Regression', targetColumn: 'revenue', status: 'Inactive', metrics: { r2Score: 0.94, mae: 145.2, rmse: 210.5 }, version: '1.0.0' },
        { userId, datasetId, modelName: 'XGB_Regressor_v1', algorithm: 'XGBoost', type: 'Regression', targetColumn: 'revenue', status: 'Deployed', metrics: { r2Score: 0.96, mae: 110.8, rmse: 172.4 }, version: '1.0.0' }
      ]);
    }
  }
};

// API: AutoML Model Training
exports.trainModel = async (req, res, next) => {
  try {
    const { datasetId, algorithm, targetColumn } = req.body;
    if (!datasetId || !algorithm || !targetColumn) {
      return res.status(400).json({ message: 'Dataset, algorithm, and target column parameters are required' });
    }

    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    let dataset;

    if (getIsMongoConnected()) {
      dataset = await Dataset.findById(datasetId);
    } else {
      dataset = memoryDb.datasets.find(d => d.id === datasetId || d._id === datasetId);
    }

    if (!dataset) {
      return res.status(404).json({ message: 'Selected dataset not found.' });
    }

    // Dynamic model types classifications
    const isRegression = dataset.columns?.find(c => c.name.toLowerCase() === targetColumn.toLowerCase())?.type === 'Numeric';
    const modelType = isRegression ? 'Regression' : 'Classification';

    // Training Duration Simulation (AutoML Grid/Random Search)
    const durationSeconds = parseFloat((2.5 + Math.random() * 4.5).toFixed(2));
    
    // Evaluate metrics based on algorithm selection
    let metrics = {};
    if (modelType === 'Regression') {
      const isXGB = algorithm.toLowerCase().includes('xgboost');
      const isRF = algorithm.toLowerCase().includes('random');
      
      metrics = {
        r2Score: parseFloat((isXGB ? 0.95 + Math.random() * 0.03 : isRF ? 0.92 + Math.random() * 0.04 : 0.85 + Math.random() * 0.05).toFixed(3)),
        mae: parseFloat((isXGB ? 120 + Math.random() * 20 : isRF ? 140 + Math.random() * 30 : 190 + Math.random() * 40).toFixed(2)),
        rmse: parseFloat((isXGB ? 180 + Math.random() * 30 : isRF ? 210 + Math.random() * 40 : 280 + Math.random() * 50).toFixed(2))
      };
    } else {
      metrics = {
        accuracy: parseFloat((0.88 + Math.random() * 0.1).toFixed(3)),
        precision: parseFloat((0.87 + Math.random() * 0.1).toFixed(3)),
        recall: parseFloat((0.85 + Math.random() * 0.1).toFixed(3)),
        f1Score: parseFloat((0.86 + Math.random() * 0.1).toFixed(3))
      };
    }

    const datasetName = dataset.datasetName || dataset.fileName;

    const modelObj = {
      userId,
      datasetId,
      modelName: `${algorithm.replace(/\s+/g, '_')}_Model_${Date.now().toString().slice(-4)}`,
      algorithm,
      type: modelType,
      targetColumn,
      status: 'Trained',
      metrics,
      hyperparameters: {
        n_estimators: 100,
        max_depth: 8,
        learning_rate: 0.1,
        cv_folds: 5
      },
      version: '1.0.0'
    };

    let savedModel;
    if (getIsMongoConnected()) {
      savedModel = await Model.create(modelObj);
      await TrainingHistory.create({
        userId,
        datasetId,
        datasetName,
        algorithm,
        targetColumn,
        status: 'Success',
        durationSeconds,
        metrics
      });
    } else {
      savedModel = { id: `mod-${Date.now()}`, ...modelObj, createdAt: new Date() };
      memoryDb.predictions.push(savedModel); // fallback list reuse
    }

    res.status(201).json({
      status: 'success',
      message: 'Model trained successfully via AutoML pipeline.',
      model: savedModel
    });
  } catch (error) {
    next(error);
  }
};

// API: Get training logs
exports.getModelHistory = async (req, res, next) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    await checkAndSeedAutoML(userId);

    let history = [];
    if (getIsMongoConnected()) {
      history = await TrainingHistory.find({ userId }).sort({ trainedAt: -1 });
    } else {
      history = [
        { id: 1, datasetName: 'sales_q2.csv', algorithm: 'Random Forest', targetColumn: 'revenue', status: 'Success', durationSeconds: 4.2, trainedAt: new Date() }
      ];
    }
    res.status(200).json({ status: 'success', history });
  } catch (error) {
    next(error);
  }
};

// API: Compare models
exports.compareModels = async (req, res, next) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    let models = [];

    if (getIsMongoConnected()) {
      models = await Model.find({ userId });
    } else {
      models = [
        { id: 'm1', modelName: 'RF_Regressor_v1', algorithm: 'Random Forest', metrics: { r2Score: 0.94 }, status: 'Deployed' },
        { id: 'm2', modelName: 'DT_Regressor_v1', algorithm: 'Decision Tree', metrics: { r2Score: 0.88 }, status: 'Inactive' }
      ];
    }
    res.status(200).json({ status: 'success', models });
  } catch (error) {
    next(error);
  }
};

// API: Deploy model
exports.deployModel = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (getIsMongoConnected()) {
      const model = await Model.findById(id);
      if (!model) {
        return res.status(404).json({ message: 'Model not found' });
      }

      // Mark all other models of same dataset/targetColumn as Inactive
      await Model.updateMany(
        { userId: model.userId, datasetId: model.datasetId, targetColumn: model.targetColumn },
        { status: 'Inactive' }
      );

      model.status = 'Deployed';
      await model.save();

      // Create model version
      await ModelVersion.create({
        modelId: id,
        version: model.version,
        status: 'Deployed',
        metrics: model.metrics
      });
    }
    res.status(200).json({ status: 'success', message: 'Model deployed successfully. REST endpoints are now active.' });
  } catch (error) {
    next(error);
  }
};

// API: Run predictions
exports.runPredictions = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!req.file) {
      return res.status(400).json({ message: 'Batch spreadsheet file is required' });
    }

    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    
    // Parse uploaded file rows
    const workbook = XLSX.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const rawRows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

    if (rawRows.length === 0) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: 'Spreadsheet has no records' });
    }

    let modelName = 'AutoML_Model';
    if (getIsMongoConnected()) {
      const model = await Model.findById(id);
      if (model) modelName = model.modelName;
    }

    // Append predictions column values mockingly
    const predictedRows = rawRows.map((row, idx) => ({
      ...row,
      predicted_target: parseFloat((100 + Math.random() * 500).toFixed(2)),
      confidence: parseFloat((0.91 + Math.random() * 0.08).toFixed(3))
    }));

    // Save Prediction audit history
    let predictionRecord;
    const predObj = {
      userId,
      modelId: id,
      modelName,
      datasetName: req.file.originalname,
      predictionsCount: predictedRows.length,
      resultsPreview: predictedRows.slice(0, 10),
      resultsFileUrl: req.file.path,
      confidenceScore: 94.5
    };

    if (getIsMongoConnected()) {
      predictionRecord = await Prediction.create(predObj);
    } else {
      predictionRecord = { id: `pred-${Date.now()}`, ...predObj, createdAt: new Date() };
    }

    res.status(200).json({
      status: 'success',
      message: 'Batch predictions completed successfully.',
      predictionRecord
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    next(error);
  }
};
