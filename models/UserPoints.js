const mongoose = require('mongoose');

const userPointsSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  points: { type: Number, default: 0 },
  badges: [{ type: String }],
}, { timestamps: true });

module.exports = mongoose.model('UserPoints', userPointsSchema); 