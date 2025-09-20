const Transaction = require('../models/Transaction');
const mongoose = require('mongoose');
const Balance = require('../models/Balance');
const User = require('../models/User');
const notificationService = require('../services/notification.service');

exports.getAll = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, userId, type, status } = req.query;
    const filter = {};
    if (userId && mongoose.Types.ObjectId.isValid(userId)) filter.userId = userId;
    if (type) filter.type = type;
    if (status) filter.status = status;
    const transactions = await Transaction.find(filter)
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await Transaction.countDocuments(filter);
    res.json({ transactions, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid transaction id' });
    const transaction = await Transaction.findById(id);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
    res.json(transaction);
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { userId, ...rest } = req.body;
    if (!mongoose.Types.ObjectId.isValid(userId)) return res.status(400).json({ message: 'Invalid userId' });
    const transaction = await Transaction.create({ userId, ...rest });
    res.status(201).json(transaction);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid transaction id' });
    const transaction = await Transaction.findByIdAndUpdate(id, req.body, { new: true });
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
    res.json(transaction);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid transaction id' });
    const transaction = await Transaction.findByIdAndDelete(id);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
    res.json({ message: 'Transaction deleted' });
  } catch (err) {
    next(err);
  }
};

exports.transfer = async (req, res, next) => {
  try {
    const { fromUserId, toUserId, amount, description, note, date } = req.body;
    if (!mongoose.Types.ObjectId.isValid(fromUserId) || !mongoose.Types.ObjectId.isValid(toUserId)) {
      return res.status(400).json({ message: 'Invalid user IDs' });
    }
    if (fromUserId === toUserId) {
      return res.status(400).json({ message: 'Cannot transfer to self' });
    }
    // Validate parent and child roles
    const parent = await User.findById(fromUserId);
    const child = await User.findById(toUserId);
    if (!parent || !child) return res.status(404).json({ message: 'Parent or child not found' });
    if (parent.role !== 'parent' && parent.role !== 'co-parent') return res.status(400).json({ message: 'Sender must be a parent or co-parent' });
    if (child.role !== 'child') return res.status(400).json({ message: 'Recipient must be a child' });
    // Check parent balance
    const parentBalance = await Balance.findOne({ userId: fromUserId });
    if (!parentBalance || parentBalance.balance < amount) {
      return res.status(400).json({ message: 'Insufficient parent balance' });
    }
    // Withdraw from parent
    parentBalance.balance -= amount;
    await parentBalance.save();
    // Deposit to child
    let childBalance = await Balance.findOne({ userId: toUserId });
    if (!childBalance) {
      childBalance = await Balance.create({ userId: toUserId, balance: 0 });
    }
    childBalance.balance += amount;
    await childBalance.save();
    // Create transactions
    const withdrawal = await Transaction.create({
      userId: fromUserId,
      type: 'withdrawal',
      amount,
      description: description || `Transfer to child ${child._id}`,
      note,
      date,
      status: 'successful'
    });
    const deposit = await Transaction.create({
      userId: toUserId,
      type: 'deposit',
      amount,
      description: description || `Transfer from parent ${parent._id}`,
      note,
      date,
      status: 'successful'
    });
    
    // Send notifications
    await notificationService.sendNotification(
      fromUserId,
      'transaction',
      `You transferred $${amount} to ${child.firstName || child.email}`,
      { transactionId: withdrawal._id, type: 'withdrawal', amount },
      `/transactions/${withdrawal._id}`
    );
    
    await notificationService.sendNotification(
      toUserId,
      'transaction',
      `You received $${amount} from ${parent.firstName || parent.email}`,
      { transactionId: deposit._id, type: 'deposit', amount },
      `/transactions/${deposit._id}`
    );
    
    res.status(201).json({ withdrawal, deposit });
  } catch (err) {
    next(err);
  }
};

exports.spend = async (req, res, next) => {
  try {
    const { userId, amount, description, category, note, date } = req.body;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: 'Invalid userId' });
    }
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const balance = await Balance.findOne({ userId });
    if (!balance || balance.balance < amount) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }
    // Deduct from balance
    balance.balance -= amount;
    await balance.save();
    // Create expense transaction
    const transaction = await Transaction.create({
      userId,
      type: 'expense',
      amount,
      description: description || 'Expense',
      category,
      note,
      date,
      status: 'successful'
    });
    
    // Send notification for expense
    await notificationService.sendNotification(
      userId,
      'transaction',
      `You spent $${amount} on ${description || 'expense'}`,
      { transactionId: transaction._id, type: 'expense', amount, category },
      `/transactions/${transaction._id}`
    );
    
    res.status(201).json(transaction);
  } catch (err) {
    next(err);
  }
};

exports.accountTransfer = async (req, res, next) => {
  try {
    const { fromUserId, toUserId, amount, fromAccount, toAccount, description, note, date } = req.body;
    if (!mongoose.Types.ObjectId.isValid(fromUserId) || !mongoose.Types.ObjectId.isValid(toUserId)) {
      return res.status(400).json({ message: 'Invalid user IDs' });
    }
    if (fromUserId === toUserId && fromAccount === toAccount) {
      return res.status(400).json({ message: 'Cannot transfer to same account' });
    }
    // Validate parent and child roles
    const parent = await User.findById(fromUserId);
    const child = await User.findById(toUserId);
    if (!parent || !child) return res.status(404).json({ message: 'Parent or child not found' });
    if (parent.role !== 'parent' && parent.role !== 'co-parent') return res.status(400).json({ message: 'Sender must be a parent or co-parent' });
    if (child.role !== 'child') return res.status(400).json({ message: 'Recipient must be a child' });
    // Get balances
    const parentBalance = await Balance.findOne({ userId: fromUserId });
    let childBalance = await Balance.findOne({ userId: toUserId });
    if (!parentBalance) return res.status(400).json({ message: 'Parent balance not found' });
    if (!childBalance) childBalance = await Balance.create({ userId: toUserId, balance: 0, savings: 0 });
    // Check parent has enough in fromAccount
    if ((fromAccount === 'checking' && parentBalance.balance < amount) || (fromAccount === 'savings' && (parentBalance.savings || 0) < amount)) {
      return res.status(400).json({ message: 'Insufficient parent funds in ' + fromAccount });
    }
    // Withdraw from parent
    if (fromAccount === 'checking') parentBalance.balance -= amount;
    else parentBalance.savings = (parentBalance.savings || 0) - amount;
    await parentBalance.save();
    // Deposit to child
    if (toAccount === 'checking') childBalance.balance += amount;
    else childBalance.savings = (childBalance.savings || 0) + amount;
    await childBalance.save();
    // Create transactions
    const withdrawal = await Transaction.create({
      userId: fromUserId,
      type: 'withdrawal',
      amount,
      description: description || `Transfer to child ${child._id} (${toAccount})`,
      note,
      date,
      status: 'successful',
      category: fromAccount
    });
    const deposit = await Transaction.create({
      userId: toUserId,
      type: 'deposit',
      amount,
      description: description || `Transfer from parent ${parent._id} (${fromAccount})`,
      note,
      date,
      status: 'successful',
      category: toAccount
    });
    
    // Send notifications for account transfer
    await notificationService.sendNotification(
      fromUserId,
      'transaction',
      `You transferred $${amount} from ${fromAccount} to ${child.firstName || child.email}'s ${toAccount}`,
      { transactionId: withdrawal._id, type: 'withdrawal', amount, fromAccount, toAccount },
      `/transactions/${withdrawal._id}`
    );
    
    await notificationService.sendNotification(
      toUserId,
      'transaction',
      `You received $${amount} in your ${toAccount} from ${parent.firstName || parent.email}`,
      { transactionId: deposit._id, type: 'deposit', amount, fromAccount, toAccount },
      `/transactions/${deposit._id}`
    );
    
    res.status(201).json({ withdrawal, deposit });
  } catch (err) {
    next(err);
  }
}; 