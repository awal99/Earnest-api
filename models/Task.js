const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: String,
  description: String,
  category: String,
  status: String,
  priority: String,
  goalId: mongoose.Schema.Types.ObjectId,
  createdAt: Date,
  updatedAt: Date,
  startDate: Date,
  startTime: String,
  dueDate: Date,
  dueTime: String,
  assignedBy: {
    id: mongoose.Schema.Types.ObjectId,
    name: String,
    role: String
  },
  assignedTo: {
    id: mongoose.Schema.Types.ObjectId,
    name: String
  },
  rewards: {
    type: String,
    value: mongoose.Schema.Types.Mixed
  },
  recurrence: {
    type: String
  },
  attachments: [{
    type: String,
    url: String,
    name: String,
    uploadedAt: Date
  }]
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema); 