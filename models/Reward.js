const mongoose = require('mongoose');

const rewardSchema = new mongoose.Schema({
  name: String,
  points: Number,
  description: String,
  icon: {
    type: String,
    name: String,
    color: String
  },
  cashValue: String,
  minRedeemAmount: Number,
  charityPartners: [String],
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  type: { type: String, default: 'cash' },
}, { timestamps: true });

module.exports = mongoose.model('Reward', rewardSchema); 