const mongoose = require('mongoose');

const learningAssignmentSchema = new mongoose.Schema({
  activityId: { type: mongoose.Schema.Types.ObjectId, ref: 'LearningActivity', required: true },
  parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  childId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedAt: { type: Date, default: Date.now },
  startTime: Date,
  endTime: Date,
  status: { type: String, enum: ['assigned', 'in_progress', 'completed', 'approved', 'rejected'], default: 'assigned' },
  selectedRewards: [{
    rewardId: { type: mongoose.Schema.Types.ObjectId, ref: 'Reward' },
    name: String,
    type: String,
    icon: String,
    value: mongoose.Schema.Types.Mixed
  }],
  quizAttempt: {
    answers: [{
      question: String,
      answer: String,
      correct: Boolean
    }],
    score: Number,
    maxScore: Number,
    attemptedAt: Date
  },
  parentReview: {
    approved: Boolean,
    feedback: String,
    reviewedAt: Date
  }
}, { timestamps: true });

module.exports = mongoose.model('LearningAssignment', learningAssignmentSchema); 