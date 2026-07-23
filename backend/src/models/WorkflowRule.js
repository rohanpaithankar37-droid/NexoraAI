const mongoose = require('mongoose');

const workflowRuleSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  triggerEvent: { 
    type: String, 
    required: true // DATASET_UPLOADED, MODEL_TRAINED, ANOMALY_DETECTED, FORECAST_OUTLIER
  },
  actionEvent: { 
    type: String, 
    required: true // PREPROCESS_DATA, GENERATE_REPORT, EMAIL_ADMIN, SEND_ALERT
  },
  status: { type: String, default: 'Active' } // Active, Inactive
}, {
  timestamps: true
});

module.exports = mongoose.model('WorkflowRule', workflowRuleSchema);
