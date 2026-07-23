const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  userName: { type: String, required: true },
  targetId: { type: String, required: true }, // datasetId, chartId, or reportId
  targetType: { type: String, required: true }, // Dataset, Chart, Report
  text: { type: String, required: true },
  parentId: { type: String } // for threaded discussions
}, {
  timestamps: true
});

module.exports = mongoose.model('Comment', commentSchema);
