const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  category: { type: String, required: true }, // MODEL, COST, SECURITY, DATA_QUALITY
  title: { type: String, required: true },
  details: { type: String, required: true },
  impact: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' }
}, {
  timestamps: true
});

module.exports = mongoose.model('Recommendation', recommendationSchema);
