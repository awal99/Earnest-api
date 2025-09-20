const User = require('../models/User');
const Invite = require('../models/Invite');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Joi = require('joi');
const Session = require('../models/Session');
const mongoose = require('mongoose');
const Balance = require('../models/Balance');
const UserPoints = require('../models/UserPoints');

exports.register = async (req, res, next) => {
  try {
    const { email, password, role, inviteToken, ...rest } = req.body;
    if (!email || !password || !role) {
      return res.status(400).json({ message: 'Email, password, and role are required.' });
    }
    // Check if user already exists
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'User already exists.' });
    }
    // If inviteToken is provided, validate invite
    let invite;
    if (inviteToken) {
      invite = await Invite.findOne({ token: inviteToken, status: 'pending', expiresAt: { $gt: new Date() } });
      if (!invite || invite.email !== email) {
        return res.status(400).json({ message: 'Invalid or expired invite.' });
      }
      invite.status = 'accepted';
      invite.acceptedAt = new Date();
      await invite.save();
    }
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ email, password: hashedPassword, role, ...rest });
    // Create savings and checking accounts
    await Balance.create({ userId: user._id, balance: 0, savings: 0 });
    // Generate JWT
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ user: { id: user._id, email: user.email, role: user.role }, token });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ user: { id: user._id, email: user.email, role: user.role }, token });
  } catch (err) {
    next(err);
  }
};

const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  role: Joi.string().valid('parent', 'child', 'co-parent', 'nanny')
});

exports.getAll = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
    const { error, value } = paginationSchema.validate(req.query);
    if (error) return res.status(400).json({ message: error.details[0].message });
    const { page, limit, role } = value;
    const filter = role ? { role } : {};
    const users = await User.find(filter)
      .skip((page - 1) * limit)
      .limit(limit);
    const total = await User.countDocuments(filter);
    res.json({ users, total, page, limit });
  } catch (err) {
    next(err);
  }
};

exports.getChildren = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
    const { error, value } = paginationSchema.validate(req.query);
    if (error) return res.status(400).json({ message: error.details[0].message });
    const { page, limit } = value;
    const users = await User.find({ role: 'child' })
      .skip((page - 1) * limit)
      .limit(limit);
    const total = await User.countDocuments({ role: 'child' });
    res.json({ users, total, page, limit });
  } catch (err) {
    next(err);
  }
};

exports.getChildrenByParent = async (req, res, next) => {
  try {
    const { parentId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(parentId)) return res.status(400).json({ message: 'Invalid parentId' });
    const children = await User.find({ role: 'child', linkedUsers: parentId });
    res.json(children);
  } catch (err) {
    next(err);
  }
};

exports.getRelations = async (req, res, next) => {
  try {
    const { childId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(childId)) return res.status(400).json({ message: 'Invalid childId' });
    const child = await User.findById(childId);
    if (!child) return res.status(404).json({ message: 'Child not found' });
    const relations = await User.find({ _id: { $in: child.linkedUsers } });
    res.json(relations);
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid user id' });
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    next(err);
  }
};

const updateUserSchema = Joi.object({
  firstName: Joi.string(),
  lastName: Joi.string(),
  avatar: Joi.string(),
  username: Joi.string(),
  email: Joi.string().email(),
  dateOfBirth: Joi.date(),
  preferences: Joi.object({
    language: Joi.string(),
    notifications: Joi.boolean(),
    currency: Joi.string()
  }),
  isActive: Joi.boolean()
});

exports.update = async (req, res, next) => {
  try {
    const { error } = updateUserSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid user id' });
    const user = await User.findByIdAndUpdate(id, req.body, { new: true });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid user id' });
    const user = await User.findByIdAndDelete(id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted' });
  } catch (err) {
    next(err);
  }
};

const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required()
});

exports.refreshToken = async (req, res, next) => {
  try {
    const { error } = refreshTokenSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });
    const { refreshToken } = req.body;
    const user = await User.findOne({ refreshToken });
    if (!user) return res.status(401).json({ message: 'Invalid refresh token' });
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token });
  } catch (err) {
    next(err);
  }
};

exports.logout = async (req, res, next) => {
  try {
    const userId = req.user.id;
    await User.findByIdAndUpdate(userId, { $unset: { refreshToken: 1 } });
    // Optionally, invalidate all sessions for this user
    await Session.updateMany({ userId }, { isActive: false });
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
};

exports.activate = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndUpdate(id, { isActive: true }, { new: true });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User activated', user });
  } catch (err) {
    next(err);
  }
};

exports.deactivate = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndUpdate(id, { isActive: false }, { new: true });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deactivated', user });
  } catch (err) {
    next(err);
  }
};

exports.getUserPoints = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid user id' });
    let userPoints = await UserPoints.findOne({ userId: id });
    if (!userPoints) userPoints = await UserPoints.create({ userId: id, points: 0, badges: [] });
    res.json(userPoints);
  } catch (err) {
    next(err);
  }
};

exports.adjustUserPoints = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
    const { id } = req.params;
    const { points } = req.body;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid user id' });
    if (typeof points !== 'number') return res.status(400).json({ message: 'Points must be a number' });
    let userPoints = await UserPoints.findOneAndUpdate(
      { userId: id },
      { $inc: { points }, $set: { updatedAt: new Date() } },
      { new: true, upsert: true }
    );
    res.json(userPoints);
  } catch (err) {
    next(err);
  }
};

exports.addUserBadge = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
    const { id } = req.params;
    const { badge } = req.body;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid user id' });
    if (!badge) return res.status(400).json({ message: 'Badge is required' });
    let userPoints = await UserPoints.findOne({ userId: id });
    if (!userPoints) userPoints = await UserPoints.create({ userId: id, points: 0, badges: [] });
    if (!userPoints.badges.includes(badge)) {
      userPoints.badges.push(badge);
      userPoints.updatedAt = new Date();
      await userPoints.save();
    }
    res.json(userPoints);
  } catch (err) {
    next(err);
  }
};

exports.removeUserBadge = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
    const { id } = req.params;
    const { badge } = req.body;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid user id' });
    if (!badge) return res.status(400).json({ message: 'Badge is required' });
    let userPoints = await UserPoints.findOne({ userId: id });
    if (!userPoints) return res.status(404).json({ message: 'UserPoints not found' });
    userPoints.badges = userPoints.badges.filter(b => b !== badge);
    userPoints.updatedAt = new Date();
    await userPoints.save();
    res.json(userPoints);
  } catch (err) {
    next(err);
  }
}; 