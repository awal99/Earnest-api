const mongoose = require('mongoose');

const moduleAttemptSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  moduleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Module', required: true },
  answers: [{
    question: String,
    answer: String,
    correct: Boolean
  }],
  score: { type: Number, required: true },
  maxScore: { type: Number, required: true },
  completed: { type: Boolean, default: false },
  attemptDate: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('ModuleAttempt', moduleAttemptSchema); 