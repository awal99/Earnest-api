const Joi = require('joi');

const idParam = Joi.object({
  id: Joi.string().length(24).hex().required()
});

module.exports = {
  idParam
}; 