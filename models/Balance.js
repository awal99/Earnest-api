const mongoose = require('mongoose');

const balanceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  allowance: Number,
  balance: Number,
  spendingLimit: Number,
  lastActivity: Date,
  currentBalance: Number,
  weeklySpending: Number,
  savings: Number
});

module.exports = mongoose.model('Balance', balanceSchema); 