const Saving = require('../models/Saving');
const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const notificationService = require('../services/notification.service');

exports.create = async (req, res, next) => {
  try {
    const { userId, ...rest } = req.body;
    if (!mongoose.Types.ObjectId.isValid(userId)) return res.status(400).json({ message: 'Invalid userId' });
    const saving = await Saving.create({ userId, ...rest });
    
    // Send notification for new saving goal
    await notificationService.sendNotification(
      userId,
      'saving',
      `New saving goal created: ${saving.title} - Target: $${saving.targetAmount}`,
      { savingId: saving._id, targetAmount: saving.targetAmount },
      `/saving-goals/${saving._id}`
    );
    
    res.status(201).json(saving);
  } catch (err) {
    next(err);
  }
};

exports.getByChild = async (req, res, next) => {
  try {
    const { childId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(childId)) return res.status(400).json({ message: 'Invalid childId' });
    const savings = await Saving.find({ userId: childId });
    const savingsWithTransactions = await Promise.all(savings.map(async (saving) => {
      const transactions = await Transaction.find({ userId: childId, $or: [ { category: 'savings' }, { category: saving._id.toString() } ] });
      return { ...saving.toObject(), transactions };
    }));
    res.json(savingsWithTransactions);
  } catch (err) {
    next(err);
  }
};

exports.getAll = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, userId } = req.query;
    const filter = userId && mongoose.Types.ObjectId.isValid(userId) ? { userId } : {};
    const savings = await Saving.find(filter)
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await Saving.countDocuments(filter);
    const savingsWithTransactions = await Promise.all(savings.map(async (saving) => {
      const transactions = await Transaction.find({ userId: saving.userId, $or: [ { category: 'savings' }, { category: saving._id.toString() } ] });
      return { ...saving.toObject(), transactions };
    }));
    res.json({ savings: savingsWithTransactions, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid saving id' });
    const saving = await Saving.findByIdAndUpdate(id, req.body, { new: true });
    if (!saving) return res.status(404).json({ message: 'Saving goal not found' });
    res.json(saving);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid saving id' });
    const saving = await Saving.findByIdAndDelete(id);
    if (!saving) return res.status(404).json({ message: 'Saving goal not found' });
    res.json({ message: 'Saving goal deleted' });
  } catch (err) {
    next(err);
  }
};

exports.deposit = async (req, res, next) => {
  try {
    const { userId, savingId, amount, description, note, date } = req.body;
    if (!mongoose.Types.ObjectId.isValid(userId) || !mongoose.Types.ObjectId.isValid(savingId)) {
      return res.status(400).json({ message: 'Invalid userId or savingId' });
    }
    const saving = await Saving.findById(savingId);
    if (!saving || saving.userId.toString() !== userId) return res.status(404).json({ message: 'Saving goal not found for user' });
    
    // Update saving and balance
    const oldAmount = saving.currentAmount || 0;
    saving.currentAmount = oldAmount + amount;
    await saving.save();
    
    const balance = await require('../models/Balance').findOne({ userId });
    if (balance) {
      balance.savings = (balance.savings || 0) + amount;
      await balance.save();
    }
    
    // Create transaction
    const transaction = await require('../models/Transaction').create({
      userId,
      type: 'deposit',
      amount,
      description: description || 'Deposit to savings',
      note,
      date,
      status: 'successful',
      category: savingId.toString()
    });
    
    // Send notification for deposit
    await notificationService.sendNotification(
      userId,
      'saving',
      `Deposited $${amount} to "${saving.title}" - Progress: $${saving.currentAmount}/${saving.targetAmount}`,
      { savingId: saving._id, amount, currentAmount: saving.currentAmount, targetAmount: saving.targetAmount },
      `/saving-goals/${saving._id}`
    );
    
    // Check for milestone achievements
    const progress = (saving.currentAmount / saving.targetAmount) * 100;
    if (progress >= 25 && progress < 50 && (oldAmount / saving.targetAmount) * 100 < 25) {
      await notificationService.sendNotification(
        userId,
        'saving',
        `🎉 25% milestone reached for "${saving.title}"! Keep up the great work!`,
        { savingId: saving._id, milestone: 25 },
        `/saving-goals/${saving._id}`
      );
    } else if (progress >= 50 && progress < 75 && (oldAmount / saving.targetAmount) * 100 < 50) {
      await notificationService.sendNotification(
        userId,
        'saving',
        `🎉 50% milestone reached for "${saving.title}"! You're halfway there!`,
        { savingId: saving._id, milestone: 50 },
        `/saving-goals/${saving._id}`
      );
    } else if (progress >= 75 && progress < 100 && (oldAmount / saving.targetAmount) * 100 < 75) {
      await notificationService.sendNotification(
        userId,
        'saving',
        `🎉 75% milestone reached for "${saving.title}"! Almost there!`,
        { savingId: saving._id, milestone: 75 },
        `/saving-goals/${saving._id}`
      );
    } else if (progress >= 100 && (oldAmount / saving.targetAmount) * 100 < 100) {
      await notificationService.sendNotification(
        userId,
        'saving',
        `🎉 Congratulations! You've reached your saving goal "${saving.title}"!`,
        { savingId: saving._id, milestone: 100, completed: true },
        `/saving-goals/${saving._id}`
      );
    }
    
    res.status(201).json({ saving, transaction });
  } catch (err) {
    next(err);
  }
};

exports.withdraw = async (req, res, next) => {
  try {
    const { userId, savingId, amount, description, note, date } = req.body;
    if (!mongoose.Types.ObjectId.isValid(userId) || !mongoose.Types.ObjectId.isValid(savingId)) {
      return res.status(400).json({ message: 'Invalid userId or savingId' });
    }
    const saving = await Saving.findById(savingId);
    if (!saving || saving.userId.toString() !== userId) return res.status(404).json({ message: 'Saving goal not found for user' });
    if ((saving.currentAmount || 0) < amount) return res.status(400).json({ message: 'Insufficient savings in goal' });
    
    // Update saving and balance
    saving.currentAmount -= amount;
    await saving.save();
    
    const balance = await require('../models/Balance').findOne({ userId });
    if (balance) {
      balance.savings = (balance.savings || 0) - amount;
      await balance.save();
    }
    
    // Create transaction
    const transaction = await require('../models/Transaction').create({
      userId,
      type: 'withdrawal',
      amount,
      description: description || 'Withdraw from savings',
      note,
      date,
      status: 'successful',
      category: savingId.toString()
    });
    
    // Send notification for withdrawal
    await notificationService.sendNotification(
      userId,
      'saving',
      `Withdrew $${amount} from "${saving.title}" - Remaining: $${saving.currentAmount}/${saving.targetAmount}`,
      { savingId: saving._id, amount, currentAmount: saving.currentAmount, targetAmount: saving.targetAmount },
      `/saving-goals/${saving._id}`
    );
    
    res.status(201).json({ saving, transaction });
  } catch (err) {
    next(err);
  }
}; 