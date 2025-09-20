const LearningActivity = require('../models/LearningActivity');

exports.create = async (req, res, next) => {
  try {
    const activity = await LearningActivity.create(req.body);
    res.status(201).json(activity);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const activity = await LearningActivity.findByIdAndUpdate(id, req.body, { new: true });
    if (!activity) return res.status(404).json({ message: 'Learning activity not found' });
    res.json(activity);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    const activity = await LearningActivity.findByIdAndDelete(id);
    if (!activity) return res.status(404).json({ message: 'Learning activity not found' });
    res.json({ message: 'Learning activity deleted' });
  } catch (err) {
    next(err);
  }
};

exports.getAll = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;
    const [activities, total] = await Promise.all([
      LearningActivity.find().skip(skip).limit(limit),
      LearningActivity.countDocuments()
    ]);
    res.json({ activities, total, page, limit });
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const activity = await LearningActivity.findById(id);
    if (!activity) return res.status(404).json({ message: 'Learning activity not found' });
    res.json(activity);
  } catch (err) {
    next(err);
  }
}; 