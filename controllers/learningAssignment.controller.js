const LearningAssignment = require('../models/LearningAssignment');
const LearningActivity = require('../models/LearningActivity');
const Reward = require('../models/Reward');
const UserPoints = require('../models/UserPoints');
const notificationService = require('../services/notification.service');
const User = require('../models/User');

exports.assign = async (req, res, next) => {
  try {
    const { activityId, childId, selectedRewards } = req.body;
    const parentId = req.user.id;
    // Validate activity exists
    const activity = await LearningActivity.findById(activityId);
    if (!activity) return res.status(404).json({ message: 'Learning activity not found' });
    // Optionally validate rewards exist
    // Create assignment
    const assignment = await LearningAssignment.create({
      activityId,
      parentId,
      childId,
      selectedRewards,
      status: 'assigned'
    });
    // Notify child
    await notificationService.sendNotification(
      childId,
      'learning',
      `You have been assigned a new learning activity: ${activity.title}`,
      { activityId, assignmentId: assignment._id }
    );
    res.status(201).json(assignment);
  } catch (err) {
    next(err);
  }
};

exports.list = async (req, res, next) => {
  try {
    const { parentId, childId, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (parentId) filter.parentId = parentId;
    if (childId) filter.childId = childId;
    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const [assignments, total] = await Promise.all([
      LearningAssignment.find(filter).skip(skip).limit(parseInt(limit, 10)),
      LearningAssignment.countDocuments(filter)
    ]);
    res.json({ assignments, total, page: parseInt(page, 10), limit: parseInt(limit, 10) });
  } catch (err) {
    next(err);
  }
};

exports.review = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { approved, feedback } = req.body;
    const assignment = await LearningAssignment.findById(id).populate('activityId');
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    if (assignment.status !== 'completed') {
      return res.status(400).json({ message: 'Assignment not yet completed by child' });
    }
    assignment.parentReview = {
      approved,
      feedback,
      reviewedAt: new Date()
    };
    assignment.status = approved ? 'approved' : 'rejected';
    // Release rewards if approved
    if (approved) {
      assignment.selectedRewards = assignment.selectedRewards.map(r => ({ ...r, released: true, releasedAt: new Date() }));
      // Deliver rewards to child
      const childId = assignment.childId;
      let userPoints = await UserPoints.findOne({ userId: childId });
      if (!userPoints) userPoints = await UserPoints.create({ userId: childId, points: 0, badges: [] });
      for (const reward of assignment.selectedRewards) {
        if (reward.type === 'points' && reward.value) {
          userPoints.points += Number(reward.value);
        } else if (reward.type === 'badge' && reward.name) {
          if (!userPoints.badges.includes(reward.name)) {
            userPoints.badges.push(reward.name);
          }
        }
      }
      await userPoints.save();
      // Notify child of approval and rewards
      await notificationService.sendNotification(
        childId,
        'learning',
        `Your learning activity "${assignment.activityId.title}" has been approved! You have received your rewards.`,
        { assignmentId: assignment._id }
      );
    } else {
      // Notify child of rejection
      await notificationService.sendNotification(
        assignment.childId,
        'learning',
        `Your learning activity "${assignment.activityId.title}" was reviewed and needs more work.`,
        { assignmentId: assignment._id }
      );
    }
    await assignment.save();
    res.json(assignment);
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const assignment = await LearningAssignment.findById(id).populate('activityId');
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    res.json(assignment);
  } catch (err) {
    next(err);
  }
};

exports.startReading = async (req, res, next) => {
  try {
    const { id } = req.params;
    const assignment = await LearningAssignment.findById(id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    if (assignment.status !== 'assigned') return res.status(400).json({ message: 'Cannot start reading in current status' });
    assignment.startTime = new Date();
    assignment.status = 'in_progress';
    await assignment.save();
    res.json(assignment);
  } catch (err) {
    next(err);
  }
};

exports.finishReading = async (req, res, next) => {
  try {
    const { id } = req.params;
    const assignment = await LearningAssignment.findById(id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    if (assignment.status !== 'in_progress') return res.status(400).json({ message: 'Cannot finish reading in current status' });
    assignment.endTime = new Date();
    assignment.status = 'completed';
    await assignment.save();
    // Notify parent
    await notificationService.sendNotification(
      assignment.parentId,
      'learning',
      `Your child has completed the learning activity. Please review and approve.`,
      { assignmentId: assignment._id }
    );
    res.json(assignment);
  } catch (err) {
    next(err);
  }
};

exports.submitQuiz = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { answers } = req.body;
    const assignment = await LearningAssignment.findById(id).populate('activityId');
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    if (!assignment.activityId || !Array.isArray(assignment.activityId.questions)) {
      return res.status(400).json({ message: 'No quiz available for this activity' });
    }
    // Auto-grade
    let score = 0;
    const maxScore = assignment.activityId.questions.length;
    const gradedAnswers = assignment.activityId.questions.map((q) => {
      const userAnswer = answers.find(a => a.question === q.questionText);
      const correct = userAnswer && userAnswer.answer.trim().toLowerCase() === String(q.correctAnswer).trim().toLowerCase();
      if (correct) score++;
      return {
        question: q.questionText,
        answer: userAnswer ? userAnswer.answer : '',
        correct
      };
    });
    assignment.quizAttempt = {
      answers: gradedAnswers,
      score,
      maxScore,
      attemptedAt: new Date()
    };
    await assignment.save();
    res.status(200).json({
      score,
      maxScore,
      gradedAnswers
    });
  } catch (err) {
    next(err);
  }
}; 