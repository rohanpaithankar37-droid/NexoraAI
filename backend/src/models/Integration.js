const mongoose = require('mongoose');

const integrationSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  name: { type: String, required: true }, // Slack, Teams, Google Drive
  status: { type: String, enum: ['Connected', 'Disconnected'], default: 'Disconnected' },
  lastSyncedAt: { type: Date }
}, {
  timestamps: true
});

module.exports = mongoose.model('Integration', integrationSchema);
