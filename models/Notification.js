const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, required: true }, // e.g., 'task', 'system', 'reward', etc.
  message: { type: String, required: true },
  data: { type: mongoose.Schema.Types.Mixed }, // extra info for frontend
  actionUrl: { type: String }, // link to act on notification
  read: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema); 