const Joi = require('joi');

const create = Joi.object({
  title: Joi.string().required().min(3).max(100),
  description: Joi.string().required().min(10).max(500),
  content: Joi.string().required().min(50),
  category: Joi.string().required().valid('math', 'science', 'history', 'literature', 'finance', 'life-skills'),
  difficulty: Joi.string().required().valid('beginner', 'intermediate', 'advanced'),
  ageRange: Joi.object({
    min: Joi.number().integer().min(3).max(18),
    max: Joi.number().integer().min(3).max(18)
  }),
  estimatedTime: Joi.number().integer().min(5).max(120), // in minutes
  quiz: Joi.array().items(
    Joi.object({
      question: Joi.string().required().min(10),
      answer: Joi.string().required().min(1),
      options: Joi.array().items(Joi.string()).min(2).max(4).optional()
    })
  ).min(1).max(20),
  tags: Joi.array().items(Joi.string()).max(10),
  isActive: Joi.boolean().default(true)
});

const update = Joi.object({
  title: Joi.string().min(3).max(100),
  description: Joi.string().min(10).max(500),
  content: Joi.string().min(50),
  category: Joi.string().valid('math', 'science', 'history', 'literature', 'finance', 'life-skills'),
  difficulty: Joi.string().valid('beginner', 'intermediate', 'advanced'),
  ageRange: Joi.object({
    min: Joi.number().integer().min(3).max(18),
    max: Joi.number().integer().min(3).max(18)
  }),
  estimatedTime: Joi.number().integer().min(5).max(120),
  quiz: Joi.array().items(
    Joi.object({
      question: Joi.string().required().min(10),
      answer: Joi.string().required().min(1),
      options: Joi.array().items(Joi.string()).min(2).max(4).optional()
    })
  ).min(1).max(20),
  tags: Joi.array().items(Joi.string()).max(10),
  isActive: Joi.boolean()
});

const submitQuiz = Joi.object({
  answers: Joi.array().items(
    Joi.object({
      question: Joi.string().required(),
      answer: Joi.string().required()
    })
  ).required().min(1)
});

const pagination = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  category: Joi.string().valid('math', 'science', 'history', 'literature', 'finance', 'life-skills'),
  difficulty: Joi.string().valid('beginner', 'intermediate', 'advanced')
});

const idParam = Joi.object({
  id: Joi.string().length(24).hex().required()
});

module.exports = {
  create,
  update,
  submitQuiz,
  pagination,
  idParam
}; 