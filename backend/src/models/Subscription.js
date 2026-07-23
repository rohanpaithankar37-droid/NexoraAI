const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  organizationId: { type: String, required: true, unique: true },
  plan: { 
    type: String, 
    enum: ['Free', 'Starter', 'Professional', 'Enterprise'], 
    default: 'Free' 
  },
  status: { type: String, default: 'Active' },
  usageLimitBytes: { type: Number, default: 50 * 1024 * 1024 }, // 50MB free tier
  usedStorageBytes: { type: Number, default: 0 },
  aiRequestLimit: { type: Number, default: 100 },
  aiRequestsUsed: { type: Number, default: 0 },
  endsAt: { type: Date }
}, {
  timestamps: true
});

module.exports = mongoose.model('Subscription', subscriptionSchema);
