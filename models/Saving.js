const mongoose = require('mongoose');

const savingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  title: String,
  description: String,
  targetAmount: Number,
  currentAmount: Number,
  deadline: Date,
  status: String,
  icon: {
    name: String,
    library: String
  }
}, { timestamps: true });

module.exports = mongoose.model('Saving', savingSchema); 