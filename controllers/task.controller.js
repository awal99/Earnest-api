const Task = require('../models/Task');
const TaskHistory = require('../models/TaskHistory');
const UserPoints = require('../models/UserPoints');
const mongoose = require('mongoose');
const notificationService = require('../services/notification.service');

exports.getAll = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, assignedTo, assignedBy, status, category } = req.query;
    const filter = {};
    if (assignedTo) filter['assignedTo.id'] = assignedTo;
    if (assignedBy) filter['assignedBy.id'] = assignedBy;
    if (status) filter.status = status;
    if (category) filter.category = category;
    const tasks = await Task.find(filter)
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await Task.countDocuments(filter);
    // Populate history for each task
    const tasksWithHistory = await Promise.all(tasks.map(async (task) => {
      const history = await TaskHistory.find({ taskId: task._id }).sort({ createdAt: 1 });
      return { ...task.toObject(), history };
    }));
    res.json({ tasks: tasksWithHistory, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid task id' });
    const task = await Task.findById(id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    const history = await TaskHistory.find({ taskId: task._id }).sort({ createdAt: 1 });
    res.json({ ...task.toObject(), history });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const task = await Task.create(req.body);
    // Notify assigned user
    if (task.assignedTo && task.assignedTo.id) {
      await notificationService.sendNotification(
        task.assignedTo.id,
        'task',
        `You have been assigned a new task: ${task.title}`,
        { taskId: task._id },
        `/tasks/${task._id}`
      );
    }
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid task id' });
    const task = await Task.findByIdAndUpdate(id, req.body, { new: true });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid task id' });
    const task = await Task.findByIdAndDelete(id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (err) {
    next(err);
  }
};

exports.markComplete = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid task id' });
    const task = await Task.findById(id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    task.status = 'completed';
    if (req.body.attachments && Array.isArray(req.body.attachments)) {
      task.attachments = (task.attachments || []).concat(req.body.attachments);
    }
    await task.save();
    // Record history
    await TaskHistory.create({
      taskId: task._id,
      status: 'completed',
      notes: req.body.notes || '',
      userId: req.user ? req.user.id : undefined
    });
    // Notify assigner
    if (task.assignedBy && task.assignedBy.id) {
      await notificationService.sendNotification(
        task.assignedBy.id,
        'task',
        `Task completed: ${task.title}`,
        { taskId: task._id },
        `/tasks/${task._id}`
      );
    }
    res.json(task);
  } catch (err) {
    next(err);
  }
};

exports.approve = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid task id' });
    const task = await Task.findById(id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    task.status = 'approved';
    await task.save();
    // Record history
    await TaskHistory.create({
      taskId: task._id,
      status: 'approved',
      notes: req.body.notes || '',
      userId: req.user ? req.user.id : undefined
    });
    // Add points to assignee if reward type is points
    let rewardMsg = '';
    if (task.assignedTo && task.assignedTo.id && task.rewards) {
      if (task.rewards.type === 'points') {
        const points = Number(task.rewards.value) || 0;
        if (points > 0) {
          await UserPoints.findOneAndUpdate(
            { userId: task.assignedTo.id },
            { $inc: { points }, $set: { updatedAt: new Date() } },
            { upsert: true }
          );
          rewardMsg = ` You have received ${points} points for this task!`;
        }
      } else if (task.rewards.type === 'badge' && task.rewards.value) {
        await UserPoints.findOneAndUpdate(
          { userId: task.assignedTo.id },
          { $addToSet: { badges: task.rewards.value }, $set: { updatedAt: new Date() } },
          { upsert: true }
        );
        rewardMsg = ` You have earned a new badge: ${task.rewards.value} for this task!`;
      }
    }
    // Notify assignee
    if (task.assignedTo && task.assignedTo.id) {
      await notificationService.sendNotification(
        task.assignedTo.id,
        'task',
        `Your task was approved: ${task.title}.${rewardMsg}`.trim(),
        { taskId: task._id },
        `/tasks/${task._id}`
      );
    }
    res.json(task);
  } catch (err) {
    next(err);
  }
};

exports.reject = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid task id' });
    const task = await Task.findById(id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    task.status = 'rejected';
    await task.save();
    // Record history
    await TaskHistory.create({
      taskId: task._id,
      status: 'rejected',
      notes: req.body.notes || '',
      userId: req.user ? req.user.id : undefined
    });
    // Notify assignee
    if (task.assignedTo && task.assignedTo.id) {
      await notificationService.sendNotification(
        task.assignedTo.id,
        'task',
        `Your task was rejected: ${task.title}`,
        { taskId: task._id },
        `/tasks/${task._id}`
      );
    }
    res.json(task);
  } catch (err) {
    next(err);
  }
};

exports.addHistory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid task id' });
    const task = await Task.findById(id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    await TaskHistory.create({
      taskId: task._id,
      status,
      notes: notes || '',
      userId: req.user ? req.user.id : undefined
    });
    res.json({ message: 'History entry added' });
  } catch (err) {
    next(err);
  }
};

exports.assignRecurring = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { recurrence } = req.body;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid task id' });
    const task = await Task.findById(id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    task.recurrence = recurrence;
    await task.save();
    res.json(task);
  } catch (err) {
    next(err);
  }
}; 