const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema({
  name: { type: String, required: true },
  workspaceId: { type: String, required: true },
  members: [{
    userId: { type: String, required: true },
    role: { 
      type: String, 
      enum: ['Super Admin', 'Organization Admin', 'Data Scientist', 'Business Analyst', 'Viewer'], 
      default: 'Viewer' 
    }
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Team', teamSchema);
