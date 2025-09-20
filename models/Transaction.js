const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  type: { type: String, enum: ['deposit', 'withdrawal', 'income', 'expense', 'transfer', 'savings'] },
  amount: Number,
  description: String,
  category: String,
  date: Date,
  icon: String,
  note: String,
  source: String,
  status: { type: String, enum: ['successful', 'unsuccessful'] }
}, { timestamps: true });

module.exports = mongoose.model('Transaction', transactionSchema); 