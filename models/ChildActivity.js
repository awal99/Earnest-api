const mongoose = require('mongoose');

const childActivitySchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  date: Date,
  activities: [{
    type: String,
    amount: Number,
    description: String,
    icon: String,
    category: String,
    transactionId: mongoose.Schema.Types.ObjectId
  }]
});

module.exports = mongoose.model('ChildActivity', childActivitySchema); 