const mongoose = require('mongoose');

const notificationTokenSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  token: { type: String, required: true, unique: true }, // FCM Token
  deviceType: { type: String, enum: ['iOS', 'Android', 'Web'], default: 'Web' }
}, {
  timestamps: true
});

module.exports = mongoose.model('NotificationToken', notificationTokenSchema);
