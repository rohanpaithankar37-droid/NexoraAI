const mongoose = require('mongoose');

const modelSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  datasetId: { type: String, required: true },
  modelName: { type: String, required: true }, // e.g. RF_Regressor_v1
  algorithm: { type: String, required: true }, // Random Forest, XGBoost, etc.
  type: { type: String, required: true }, // Regression, Classification
  targetColumn: { type: String, required: true },
  status: { type: String, default: 'Trained' }, // Trained, Deployed, Inactive
  metrics: {
    accuracy: Number,
    precision: Number,
    recall: Number,
    f1Score: Number,
    rmse: Number,
    mae: Number,
    r2Score: Number
  },
  hyperparameters: { type: Object, default: {} },
  version: { type: String, default: '1.0.0' }
}, {
  timestamps: true
});

module.exports = mongoose.model('Model', modelSchema);
