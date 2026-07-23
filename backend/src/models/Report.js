const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  datasetId: { type: String, required: true },
  title: { type: String, required: true },
  summary: { type: String },
  insights: [{ type: String }],
  recommendations: [{ type: String }],
  fileUrl: { type: String }
}, {
  timestamps: true
});

module.exports = mongoose.model('Report', reportSchema);
