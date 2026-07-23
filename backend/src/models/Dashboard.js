const mongoose = require('mongoose');

const dashboardSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  totalDatasets: { type: Number, default: 0 },
  totalPredictions: { type: Number, default: 0 },
  aiAccuracy: { type: Number, default: 94.5 },
  activeUsers: { type: Number, default: 1 },
  reportsGenerated: { type: Number, default: 0 },
  todayActivityCount: { type: Number, default: 0 },
  datasetSummary: {
    totalRows: { type: Number, default: 0 },
    totalColumns: { type: Number, default: 0 },
    missingValues: { type: Number, default: 0 },
    duplicateRecords: { type: Number, default: 0 },
    dataQualityPercentage: { type: Number, default: 100 }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Dashboard', dashboardSchema);
