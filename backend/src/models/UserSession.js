const mongoose = require('mongoose');

const userSessionSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  device: { type: String, required: true }, // e.g. Chrome / Windows
  ipAddress: { type: String },
  status: { type: String, default: 'Active' }, // Active, Revoked
  lastActiveAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

module.exports = mongoose.model('UserSession', userSessionSchema);
