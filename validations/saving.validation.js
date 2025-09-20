const Joi = require('joi');

exports.create = Joi.object({
  userId: Joi.string().required(),
  title: Joi.string().required(),
  description: Joi.string().allow(''),
  targetAmount: Joi.number().positive().required(),
  currentAmount: Joi.number().min(0),
  deadline: Joi.date(),
  status: Joi.string().allow(''),
  icon: Joi.object({
    name: Joi.string().allow(''),
    library: Joi.string().allow('')
  }),
  paymentHistory: Joi.array().items(Joi.object({
    id: Joi.string(),
    amount: Joi.number(),
    date: Joi.date(),
    note: Joi.string().allow('')
  }))
});

exports.update = Joi.object({
  title: Joi.string(),
  description: Joi.string().allow(''),
  targetAmount: Joi.number().positive(),
  currentAmount: Joi.number().min(0),
  deadline: Joi.date(),
  status: Joi.string().allow(''),
  icon: Joi.object({
    name: Joi.string().allow(''),
    library: Joi.string().allow('')
  }),
  paymentHistory: Joi.array().items(Joi.object({
    id: Joi.string(),
    amount: Joi.number(),
    date: Joi.date(),
    note: Joi.string().allow('')
  }))
});

exports.pagination = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  userId: Joi.string()
});

exports.deposit = Joi.object({
  userId: Joi.string().required(),
  savingId: Joi.string().required(),
  amount: Joi.number().positive().required(),
  description: Joi.string().allow(''),
  note: Joi.string().allow(''),
  date: Joi.date()
});

exports.withdraw = Joi.object({
  userId: Joi.string().required(),
  savingId: Joi.string().required(),
  amount: Joi.number().positive().required(),
  description: Joi.string().allow(''),
  note: Joi.string().allow(''),
  date: Joi.date()
}); 