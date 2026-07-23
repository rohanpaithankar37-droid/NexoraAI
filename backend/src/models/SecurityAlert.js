const mongoose = require('mongoose');

const securityAlertSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  type: { type: String, required: true }, // BRUTE_FORCE, SUSPICIOUS_IP, SQL_INJECTION
  severity: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  details: { type: String, required: true },
  resolved: { type: Boolean, default: false }
}, {
  timestamps: true
});

module.exports = mongoose.model('SecurityAlert', securityAlertSchema);
