const mongoose = require('mongoose');

const systemLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  action: { type: String, required: true },
  details: String,
  ipAddress: String,
  userAgent: String,
  status: { type: String, enum: ['success', 'failure', 'info', 'warning', 'error'], default: 'info' }
}, { timestamps: true });

module.exports = mongoose.model('SystemLog', systemLogSchema); 