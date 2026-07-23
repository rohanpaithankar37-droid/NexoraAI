const mongoose = require('mongoose');

const aiAgentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  role: { type: String, required: true }, // Data Analyst Agent, Forecast Agent, etc.
  status: { type: String, enum: ['Active', 'Idle', 'Disabled'], default: 'Active' },
  lastExecutedAt: { type: Date },
  accuracyPercent: { type: Number, default: 95 },
  tasksCompleted: { type: Number, default: 0 }
}, {
  timestamps: true
});

module.exports = mongoose.model('AIAgent', aiAgentSchema);
