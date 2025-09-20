exports.validate = (schema, property = 'body') => (req, res, next) => {
  const data = property === 'query' ? req.query : req.body;
  const { error } = schema.validate(data);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }
  next();
}; 