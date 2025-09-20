const mongoose = require('mongoose');

const learningActivitySchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  coverImage: String,
  document: {
    title: String,
    url: String,
    description: String
  },
  questions: [{
    questionText: String,
    options: [String],
    correctAnswer: String
  }],
  attachments: [String]
}, { timestamps: true });

module.exports = mongoose.model('LearningActivity', learningActivitySchema); 