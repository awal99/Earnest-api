const Joi = require('joi');

exports.register = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid('parent', 'child', 'co-parent', 'nanny', 'admin').required(),
  inviteToken: Joi.string().optional(),
  firstName: Joi.string(),
  lastName: Joi.string(),
  avatar: Joi.string(),
  username: Joi.string(),
  dateOfBirth: Joi.date(),
  preferences: Joi.object({
    language: Joi.string(),
    notifications: Joi.boolean(),
    currency: Joi.string()
  })
});

exports.login = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

exports.update = Joi.object({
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

exports.refreshToken = Joi.object({
  refreshToken: Joi.string().required()
});

exports.pagination = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  role: Joi.string().valid('parent', 'child', 'co-parent', 'nanny', 'admin')
});

exports.adjustPoints = Joi.object({
  points: Joi.number().required()
});

exports.badgeAction = Joi.object({
  badge: Joi.string().required()
}); 