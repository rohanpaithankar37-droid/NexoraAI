const mongoose = require('mongoose');

const modelVersionSchema = new mongoose.Schema({
  modelId: { type: String, required: true },
  version: { type: String, required: true },
  status: { type: String, default: 'Inactive' }, // Deployed, Inactive
  metrics: { type: Object, default: {} },
  storagePath: { type: String }, // path to serialized joblib/pickle file
  trainedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

module.exports = mongoose.model('ModelVersion', modelVersionSchema);
