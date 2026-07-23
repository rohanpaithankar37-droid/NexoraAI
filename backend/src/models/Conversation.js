const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  title: { type: String, required: true },
  messages: [{
    sender: { type: String, enum: ['user', 'assistant'], required: true },
    text: { type: String, required: true },
    chartData: { type: Object }, // inline chart payload
    chartType: { type: String }, // Line, Bar, Pie, Scatter, etc.
    timestamp: { type: Date, default: Date.now }
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Conversation', conversationSchema);
