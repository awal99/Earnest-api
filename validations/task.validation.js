const Joi = require('joi');

exports.create = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().allow(''),
  category: Joi.string().allow(''),
  status: Joi.string().allow(''),
  priority: Joi.string().allow(''),
  goalId: Joi.string().allow(''),
  createdAt: Joi.date(),
  updatedAt: Joi.date(),
  startDate: Joi.date(),
  startTime: Joi.string().allow(''),
  dueDate: Joi.date(),
  dueTime: Joi.string().allow(''),
  assignedBy: Joi.object({
    id: Joi.string(),
    name: Joi.string().allow(''),
    role: Joi.string().allow('')
  }),
  assignedTo: Joi.object({
    id: Joi.string(),
    name: Joi.string().allow('')
  }),
  rewards: Joi.object({
    type: Joi.string().allow(''),
    value: Joi.any()
  }),
  recurrence: Joi.string().allow(''),
  attachments: Joi.array().items(Joi.object({
    type: Joi.string().allow(''),
    url: Joi.string().allow(''),
    name: Joi.string().allow(''),
    uploadedAt: Joi.date()
  })),
  completionHistory: Joi.array().items(Joi.object({
    status: Joi.string().allow(''),
    timestamp: Joi.date(),
    notes: Joi.string().allow('')
  }))
});

exports.update = Joi.object({
  title: Joi.string(),
  description: Joi.string().allow(''),
  category: Joi.string().allow(''),
  status: Joi.string().allow(''),
  priority: Joi.string().allow(''),
  goalId: Joi.string().allow(''),
  createdAt: Joi.date(),
  updatedAt: Joi.date(),
  startDate: Joi.date(),
  startTime: Joi.string().allow(''),
  dueDate: Joi.date(),
  dueTime: Joi.string().allow(''),
  assignedBy: Joi.object({
    id: Joi.string(),
    name: Joi.string().allow(''),
    role: Joi.string().allow('')
  }),
  assignedTo: Joi.object({
    id: Joi.string(),
    name: Joi.string().allow('')
  }),
  rewards: Joi.object({
    type: Joi.string().allow(''),
    value: Joi.any()
  }),
  recurrence: Joi.string().allow(''),
  attachments: Joi.array().items(Joi.object({
    type: Joi.string().allow(''),
    url: Joi.string().allow(''),
    name: Joi.string().allow(''),
    uploadedAt: Joi.date()
  })),
  completionHistory: Joi.array().items(Joi.object({
    status: Joi.string().allow(''),
    timestamp: Joi.date(),
    notes: Joi.string().allow('')
  }))
});

exports.pagination = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  assignedTo: Joi.string(),
  assignedBy: Joi.string(),
  status: Joi.string(),
  category: Joi.string()
}); 