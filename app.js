require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const swaggerUi = require('swagger-ui-express');
const swaggerJSDoc = require('swagger-jsdoc');
const errorHandler = require('./middlewares/error.middleware');
const app = express();

// Middleware
app.use(express.json());

// MongoDB Connection
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/earness';
mongoose.connect(mongoUri)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.error('MongoDB connection error:', err));

// Routes (to be implemented)
app.use('/api/users', require('./routes/user.routes'));
app.use('/api/balances', require('./routes/balance.routes'));
app.use('/api/transactions', require('./routes/transaction.routes'));
app.use('/api/saving-goals', require('./routes/savingGoal.routes'));
app.use('/api/tasks', require('./routes/task.routes'));
app.use('/api/modules', require('./routes/module.routes'));
app.use('/api/rewards', require('./routes/reward.routes'));
app.use('/api/activities', require('./routes/activity.routes'));
app.use('/api/invites', require('./routes/invite.routes'));
app.use('/api/files', require('./routes/file.routes'));

// Swagger UI
const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Earness API',
    version: '1.0.0',
    description: 'API documentation for Earness (Allowance, Tasks, Learning, Rewards, etc.)',
  },
  servers: [
    { url: 'http://localhost:' + (process.env.PORT || 3000) + '/api' }
  ],
};

const options = {
  swaggerDefinition,
  apis: ['./routes/*.js'], // Path to the API docs
};

const swaggerSpec = swaggerJSDoc(options);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app; 