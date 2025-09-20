const express = require('express');
const router = express.Router();

router.use('/notifications', require('./notification.routes'));

module.exports = router; 