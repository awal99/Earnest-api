const Joi = require('joi');

const upload = Joi.object({
  // No fields to validate in body, but placeholder for future (e.g., file type/size)
});

module.exports = {
  upload
}; 