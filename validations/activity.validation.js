const Joi = require('joi');

const create = Joi.object({
  child: Joi.string().required(),
  type: Joi.string().required(),
  description: Joi.string().allow(''),
  relatedId: Joi.string().optional()
});

module.exports = {
  create
}; 