const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
  datasetId: { 
    type: String, 
    required: true, 
    unique: true 
  },
  userId: { 
    type: String, 
    required: true 
  },
  executiveSummary: { 
    type: Object, 
    default: {} 
  },
  recommendations: [{ 
    type: String 
  }],
  stats: { 
    type: Object, 
    default: {} 
  },
  correlation: { 
    type: Object, 
    default: {} 
  },
  chartRecommendations: [{ 
    type: Object 
  }],
  qualityReport: { 
    type: Object, 
    default: {} 
  },
  businessInsights: { 
    type: Object, 
    default: {} 
  },
  chartsData: [{ 
    type: Object 
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Analytics', analyticsSchema);
