const Joi = require('joi');

const create = Joi.object({
  email: Joi.string().email().required(),
  role: Joi.string().valid('parent', 'co-parent', 'child', 'nanny').required(),
  expiresIn: Joi.number().integer().min(1).optional()
});

const update = Joi.object({
  status: Joi.string().valid('pending', 'accepted', 'declined', 'expired').optional()
});

module.exports = {
  create,
  update
}; 