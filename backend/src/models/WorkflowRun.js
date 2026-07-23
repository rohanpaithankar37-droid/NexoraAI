const mongoose = require('mongoose');

const workflowRunSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  name: { type: String, required: true }, // e.g. Sales Forecast automation
  steps: [{
    agentName: { type: String, required: true },
    status: { type: String, enum: ['Pending', 'Running', 'Completed', 'Failed'], default: 'Pending' }
  }],
  status: { type: String, enum: ['Running', 'Completed', 'Failed'], default: 'Running' }
}, {
  timestamps: true
});

module.exports = mongoose.model('WorkflowRun', workflowRunSchema);
