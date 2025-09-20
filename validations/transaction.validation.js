const Joi = require('joi');

exports.create = Joi.object({
  userId: Joi.string().required(),
  type: Joi.string().valid('deposit', 'withdrawal', 'income', 'expense', 'transfer', 'savings').required(),
  amount: Joi.number().required(),
  description: Joi.string().allow(''),
  category: Joi.string().allow(''),
  date: Joi.date(),
  icon: Joi.string().allow(''),
  note: Joi.string().allow(''),
  source: Joi.string().allow(''),
  status: Joi.string().valid('successful', 'unsuccessful')
});

exports.update = Joi.object({
  type: Joi.string().valid('deposit', 'withdrawal', 'income', 'expense', 'transfer', 'savings'),
  amount: Joi.number(),
  description: Joi.string().allow(''),
  category: Joi.string().allow(''),
  date: Joi.date(),
  icon: Joi.string().allow(''),
  note: Joi.string().allow(''),
  source: Joi.string().allow(''),
  status: Joi.string().valid('successful', 'unsuccessful')
});

exports.pagination = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  userId: Joi.string(),
  type: Joi.string().valid('deposit', 'withdrawal', 'income', 'expense', 'transfer', 'savings'),
  status: Joi.string().valid('successful', 'unsuccessful')
});

exports.transfer = Joi.object({
  fromUserId: Joi.string().required(),
  toUserId: Joi.string().required(),
  amount: Joi.number().positive().required(),
  description: Joi.string().allow(''),
  note: Joi.string().allow(''),
  date: Joi.date()
});

exports.spend = Joi.object({
  userId: Joi.string().required(),
  amount: Joi.number().positive().required(),
  description: Joi.string().allow(''),
  category: Joi.string().allow(''),
  note: Joi.string().allow(''),
  date: Joi.date()
});

exports.accountTransfer = Joi.object({
  fromUserId: Joi.string().required(),
  toUserId: Joi.string().required(),
  amount: Joi.number().positive().required(),
  fromAccount: Joi.string().valid('checking', 'savings').required(),
  toAccount: Joi.string().valid('checking', 'savings').required(),
  description: Joi.string().allow(''),
  note: Joi.string().allow(''),
  date: Joi.date()
}); 