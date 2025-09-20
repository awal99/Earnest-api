const Joi = require('joi');

exports.create = Joi.object({
  userId: Joi.string().required(),
  allowance: Joi.number().min(0).default(0),
  balance: Joi.number().min(0).default(0),
  spendingLimit: Joi.number().min(0),
  lastActivity: Joi.date(),
  currentBalance: Joi.number().min(0),
  weeklySpending: Joi.number().min(0),
  savings: Joi.number().min(0)
});

exports.update = Joi.object({
  allowance: Joi.number().min(0),
  balance: Joi.number().min(0),
  spendingLimit: Joi.number().min(0),
  lastActivity: Joi.date(),
  currentBalance: Joi.number().min(0),
  weeklySpending: Joi.number().min(0),
  savings: Joi.number().min(0)
});

exports.pagination = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  userId: Joi.string()
}); 