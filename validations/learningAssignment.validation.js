const Joi = require('joi');

const assign = Joi.object({
  activityId: Joi.string().required(),
  childId: Joi.string().required(),
  selectedRewards: Joi.array().items(
    Joi.object({
      rewardId: Joi.string().required(),
      name: Joi.string().required(),
      type: Joi.string().required(),
      icon: Joi.string().allow(''),
      value: Joi.any()
    })
  ).min(1).required()
});

const quizAnswer = Joi.object({
  question: Joi.string().required(),
  answer: Joi.string().required()
});

const submitQuiz = Joi.object({
  answers: Joi.array().items(quizAnswer).min(1).required()
});

const review = Joi.object({
  approved: Joi.boolean().required(),
  feedback: Joi.string().allow('')
});

module.exports = {
  assign,
  submitQuiz,
  review
}; 