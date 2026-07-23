const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  event: { type: String, required: true }, // Dataset Uploaded, Model Trained, Prediction Generated, Report Downloaded, User Login
  details: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
}, {
  timestamps: true
});

module.exports = mongoose.model('ActivityLog', activityLogSchema);
