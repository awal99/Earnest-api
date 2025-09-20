const mongoose = require('mongoose');

const rewardHistorySchema = new mongoose.Schema({
  rewardId: { type: mongoose.Schema.Types.ObjectId, ref: 'Reward', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true }, // e.g., 'redeemed', 'awarded', 'created', etc.
  details: { type: mongoose.Schema.Types.Mixed },
}, { timestamps: true });

module.exports = mongoose.model('RewardHistory', rewardHistorySchema); 