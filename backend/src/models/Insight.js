const mongoose = require('mongoose');

const insightSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  highestGrowthCategory: { type: String, default: 'N/A' },
  predictionConfidence: { type: Number, default: 92.5 },
  dataQualityScore: { type: Number, default: 100 },
  riskAlerts: [{ type: String }],
  trendSummary: { type: String, default: '' },
  recommendedActions: [{ type: String }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Insight', insightSchema);
