const Balance = require('../models/Balance');
const mongoose = require('mongoose');
const User = require('../models/User');

exports.getByChild = async (req, res, next) => {
  try {
    const { childId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(childId)) return res.status(400).json({ message: 'Invalid childId' });
    const balance = await Balance.findOne({ userId: childId });
    if (!balance) return res.status(404).json({ message: 'Balance not found' });
    res.json(balance);
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { userId, ...rest } = req.body;
    if (!mongoose.Types.ObjectId.isValid(userId)) return res.status(400).json({ message: 'Invalid userId' });
    const existing = await Balance.findOne({ userId });
    if (existing) return res.status(409).json({ message: 'Balance already exists for this user' });
    const balance = await Balance.create({ userId, ...rest });
    res.status(201).json(balance);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { childId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(childId)) return res.status(400).json({ message: 'Invalid childId' });
    const balance = await Balance.findOneAndUpdate({ userId: childId }, req.body, { new: true });
    if (!balance) return res.status(404).json({ message: 'Balance not found' });
    res.json(balance);
  } catch (err) {
    next(err);
  }
};

exports.getAll = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, userId } = req.query;
    const filter = userId && mongoose.Types.ObjectId.isValid(userId) ? { userId } : {};
    const balances = await Balance.find(filter)
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await Balance.countDocuments(filter);
    res.json({ balances, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const { childId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(childId)) return res.status(400).json({ message: 'Invalid childId' });
    const balance = await Balance.findOneAndDelete({ userId: childId });
    if (!balance) return res.status(404).json({ message: 'Balance not found' });
    res.json({ message: 'Balance deleted' });
  } catch (err) {
    next(err);
  }
};

exports.getByParent = async (req, res, next) => {
  try {
    const { parentId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(parentId)) return res.status(400).json({ message: 'Invalid parentId' });
    // Find all children linked to this parent
    const children = await User.find({ role: 'child', linkedUsers: parentId }, '_id');
    const childIds = children.map(child => child._id);
    if (childIds.length === 0) return res.json([]);
    // Find balances for all these children
    const balances = await Balance.find({ userId: { $in: childIds } });
    res.json(balances);
  } catch (err) {
    next(err);
  }
}; 