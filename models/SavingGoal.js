const mongoose = require('mongoose');

const savingGoalSchema = new mongoose.Schema({
  child: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  icon: { type: String },
  deadline: { type: Date },
  targetAmount: { type: Number, required: true },
  currentAmount: { type: Number, default: 0 },
  paymentHistory: [{
    amount: Number,
    date: { type: Date, default: Date.now },
    transaction: { type: mongoose.Schema.Types.ObjectId, ref: 'Transaction' }
  }],
}, { timestamps: true });

module.exports = mongoose.model('SavingGoal', savingGoalSchema); 