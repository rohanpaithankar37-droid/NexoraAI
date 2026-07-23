const mongoose = require('mongoose');

const datasetSchema = new mongoose.Schema({
  userId: { 
    type: String, 
    required: true 
  },
  datasetName: { 
    type: String, 
    required: true 
  },
  originalFileName: { 
    type: String, 
    required: true 
  },
  fileType: { 
    type: String, 
    default: 'csv' 
  },
  fileSize: { 
    type: Number, 
    default: 0 
  },
  rows: { 
    type: Number, 
    default: 0 
  },
  columns: [{ 
    name: String, 
    type: { type: String }, // Numeric, Categorical, Boolean, Date, Text, Currency, Percentage
    missingCount: { type: Number, default: 0 },
    completeness: { type: Number, default: 100 },
    uniqueValues: { type: Number, default: 0 }
  }],
  previewData: [{ 
    type: Object 
  }],
  uploadDate: { 
    type: Date, 
    default: Date.now 
  },
  status: { 
    type: String, 
    default: 'Uploaded' 
  }, // Uploaded, Processed, Analyzed
  description: { 
    type: String, 
    default: '' 
  },
  tags: [{ 
    type: String 
  }],
  storagePath: { 
    type: String, 
    required: true 
  },
  analysisStatus: { 
    type: String, 
    default: 'Pending' 
  },
  
  // Previous keys mapped for backward compatibility
  fileName: { type: String },
  filePath: { type: String },
  cleaningSummary: { type: Object, default: {} },
  edaData: { type: Object, default: {} }
}, {
  timestamps: true
});

module.exports = mongoose.model('Dataset', datasetSchema);
