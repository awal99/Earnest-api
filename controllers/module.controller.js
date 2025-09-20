const Module = require('../models/Module');
const ModuleAttempt = require('../models/ModuleAttempt');
const mongoose = require('mongoose');

exports.getAll = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, category, difficulty } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (difficulty) filter.difficulty = difficulty;
    
    const modules = await Module.find(filter)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });
    
    const total = await Module.countDocuments(filter);
    res.json({ modules, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid module id' });
    }
    
    const module = await Module.findById(id);
    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }
    
    res.json(module);
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can create modules' });
    }
    
    const module = await Module.create(req.body);
    res.status(201).json(module);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can update modules' });
    }
    
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid module id' });
    }
    
    const module = await Module.findByIdAndUpdate(id, req.body, { new: true });
    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }
    
    res.json(module);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can delete modules' });
    }
    
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid module id' });
    }
    
    const module = await Module.findByIdAndDelete(id);
    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }
    
    res.json({ message: 'Module deleted successfully' });
  } catch (err) {
    next(err);
  }
};

exports.submitQuiz = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { answers } = req.body;
    const userId = req.user.id;
    const moduleDoc = await Module.findById(id);
    if (!moduleDoc) return res.status(404).json({ message: 'Module not found' });
    if (!Array.isArray(moduleDoc.quiz) || moduleDoc.quiz.length === 0) {
      return res.status(400).json({ message: 'No quiz available for this module' });
    }
    // Auto-grade
    let score = 0;
    const maxScore = moduleDoc.quiz.length;
    const gradedAnswers = moduleDoc.quiz.map((q) => {
      const userAnswer = answers.find(a => a.question === q.question);
      const correct = userAnswer && userAnswer.answer.trim().toLowerCase() === String(q.answer).trim().toLowerCase();
      if (correct) score++;
      return {
        question: q.question,
        answer: userAnswer ? userAnswer.answer : '',
        correct
      };
    });
    // Record attempt
    const attempt = await ModuleAttempt.create({
      userId,
      moduleId: id,
      answers: gradedAnswers,
      score,
      maxScore,
      completed: score === maxScore
    });
    res.status(200).json({
      attemptId: attempt._id,
      score,
      maxScore,
      gradedAnswers,
      completed: score === maxScore
    });
  } catch (err) {
    next(err);
  }
}; 