const mongoose = require('mongoose');

const trainingHistorySchema = new mongoose.Schema({
  userId: { type: String, required: true },
  datasetId: { type: String, required: true },
  datasetName: { type: String, required: true },
  algorithm: { type: String, required: true },
  targetColumn: { type: String, required: true },
  status: { type: String, default: 'Success' }, // Success, Failed
  metrics: { type: Object, default: {} },
  durationSeconds: { type: Number, default: 0 },
  trainedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

module.exports = mongoose.model('TrainingHistory', trainingHistorySchema);
