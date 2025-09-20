const Reward = require('../models/Reward');
const RewardHistory = require('../models/RewardHistory');
const mongoose = require('mongoose');
const Balance = require('../models/Balance');
const User = require('../models/User');
const notificationService = require('../services/notification.service');
const UserPoints = require('../models/UserPoints');

exports.getAll = async (req, res, next) => {
  try {
    const rewards = await Reward.find();
    res.json(rewards);
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid reward id' });
    const reward = await Reward.findById(id);
    if (!reward) return res.status(404).json({ message: 'Reward not found' });
    const history = await RewardHistory.find({ rewardId: id }).sort({ createdAt: 1 });
    res.json({ ...reward.toObject(), history });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const reward = await Reward.create(req.body);
    res.status(201).json(reward);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid reward id' });
    const reward = await Reward.findByIdAndUpdate(id, req.body, { new: true });
    if (!reward) return res.status(404).json({ message: 'Reward not found' });
    res.json(reward);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid reward id' });
    const reward = await Reward.findByIdAndDelete(id);
    if (!reward) return res.status(404).json({ message: 'Reward not found' });
    res.json({ message: 'Reward deleted' });
  } catch (err) {
    next(err);
  }
};

exports.getHistory = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid reward id' });
    const history = await RewardHistory.find({ rewardId: id }).sort({ createdAt: 1 });
    res.json(history);
  } catch (err) {
    next(err);
  }
};

exports.award = async (req, res, next) => {
  try {
    const { id } = req.params; // rewardId
    const { userId, details } = req.body;
    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(userId)) return res.status(400).json({ message: 'Invalid reward or user id' });
    const reward = await Reward.findById(id);
    if (!reward) return res.status(404).json({ message: 'Reward not found' });
    // Optionally, add points/cash to user balance here
    await RewardHistory.create({
      rewardId: id,
      userId,
      action: 'awarded',
      details: details || {}
    });
    await notificationService.sendNotification(userId, 'reward', `You have been awarded a reward: ${reward.name}`, { rewardId: id }, `/rewards/${id}`);
    res.json({ message: 'Reward awarded' });
  } catch (err) {
    next(err);
  }
};

exports.revoke = async (req, res, next) => {
  try {
    const { id } = req.params; // rewardId
    const { userId, details } = req.body;
    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(userId)) return res.status(400).json({ message: 'Invalid reward or user id' });
    const reward = await Reward.findById(id);
    if (!reward) return res.status(404).json({ message: 'Reward not found' });
    // Optionally, remove points/cash from user balance here
    await RewardHistory.create({
      rewardId: id,
      userId,
      action: 'revoked',
      details: details || {}
    });
    await notificationService.sendNotification(userId, 'reward', `A reward was revoked: ${reward.name}`, { rewardId: id }, `/rewards/${id}`);
    res.json({ message: 'Reward revoked' });
  } catch (err) {
    next(err);
  }
};

exports.redeem = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid reward id' });
    const reward = await Reward.findById(id);
    if (!reward) return res.status(404).json({ message: 'Reward not found' });
    const userId = req.user.id;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    // Use UserPoints for points rewards
    let sufficient = true;
    let userPoints = await UserPoints.findOne({ userId });
    if (!userPoints) userPoints = await UserPoints.create({ userId, points: 0, badges: [] });
    if (reward.points && reward.points > 0) {
      if ((userPoints.points || 0) < reward.points) sufficient = false;
    }
    if (reward.type === 'points') {
      if ((userPoints.points || 0) < reward.points) sufficient = false;
    }
    if (!sufficient) return res.status(400).json({ message: 'Insufficient points to redeem this reward' });
    // Deduct points if type is points
    if (reward.type === 'points' && reward.points > 0) {
      userPoints.points -= reward.points;
      userPoints.updatedAt = new Date();
      await userPoints.save();
    }
    // If cash, add to balance
    if (reward.type === 'cash' && reward.cashValue && parseFloat(reward.cashValue) > 0) {
      let balance = await Balance.findOne({ userId });
      if (!balance) balance = await Balance.create({ userId, balance: 0 });
      balance.balance += parseFloat(reward.cashValue);
      await balance.save();
    }
    // If badge, add to badges
    if (reward.type === 'badge' && reward.name) {
      if (!userPoints.badges.includes(reward.name)) {
        userPoints.badges.push(reward.name);
        userPoints.updatedAt = new Date();
        await userPoints.save();
      }
    }
    // Record redemption in history
    await RewardHistory.create({
      rewardId: id,
      userId,
      action: 'redeemed',
      details: req.body.details || {}
    });
    await notificationService.sendNotification(userId, 'reward', `You redeemed a reward: ${reward.name}`, { rewardId: id }, `/rewards/${id}`);
    res.json({ message: 'Reward redeemed' });
  } catch (err) {
    next(err);
  }
}; 