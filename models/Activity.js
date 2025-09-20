const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  child: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, required: true },
  description: { type: String },
  relatedId: { type: mongoose.Schema.Types.ObjectId },
},{timestamps:true});

module.exports = mongoose.model('Activity', activitySchema); 