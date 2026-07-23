const mongoose = require('mongoose');

const organizationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  logoUrl: { type: String },
  ownerId: { type: String, required: true },
  billingEmail: { type: String }
}, {
  timestamps: true
});

module.exports = mongoose.model('Organization', organizationSchema);
