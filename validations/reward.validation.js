const Joi = require('joi');

exports.create = Joi.object({
  name: Joi.string().required(),
  points: Joi.number().min(0),
  description: Joi.string().allow(''),
  icon: Joi.object({
    type: Joi.string().allow(''),
    name: Joi.string().allow(''),
    color: Joi.string().allow('')
  }),
  cashValue: Joi.string().allow(''),
  minRedeemAmount: Joi.number().min(0),
  charityPartners: Joi.array().items(Joi.string()),
  type: Joi.string().valid('points', 'cash', 'badge').required()
});

exports.update = Joi.object({
  name: Joi.string(),
  points: Joi.number().min(0),
  description: Joi.string().allow(''),
  icon: Joi.object({
    type: Joi.string().allow(''),
    name: Joi.string().allow(''),
    color: Joi.string().allow('')
  }),
  cashValue: Joi.string().allow(''),
  minRedeemAmount: Joi.number().min(0),
  charityPartners: Joi.array().items(Joi.string()),
  type: Joi.string().valid('points', 'cash', 'badge')
});

exports.award = Joi.object({
  userId: Joi.string().required(),
  details: Joi.object().optional()
});

exports.revoke = Joi.object({
  userId: Joi.string().required(),
  details: Joi.object().optional()
});

exports.redeem = Joi.object({
  details: Joi.object().optional()
}); 