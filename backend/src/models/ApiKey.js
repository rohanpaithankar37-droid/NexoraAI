const mongoose = require('mongoose');

const apiKeySchema = new mongoose.Schema({
  userId: { type: String, required: true },
  organizationId: { type: String, required: true },
  name: { type: String, required: true }, // e.g. production-key
  key: { type: String, required: true, unique: true },
  status: { type: String, default: 'Active' }, // Active, Revoked
  lastUsedAt: { type: Date }
}, {
  timestamps: true
});

module.exports = mongoose.model('ApiKey', apiKeySchema);
