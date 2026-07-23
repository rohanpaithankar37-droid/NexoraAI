const mongoose = require('mongoose');

const predictionSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  modelId: { type: String, required: true },
  modelName: { type: String, required: true },
  datasetName: { type: String, required: true },
  predictionsCount: { type: Number, default: 0 },
  resultsPreview: [{ type: Object }], // array of row objects with predictions
  resultsFileUrl: { type: String }, // path to predicted output CSV file
  confidenceScore: { type: Number, default: 94.5 },
  predictedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

module.exports = mongoose.model('Prediction', predictionSchema);
