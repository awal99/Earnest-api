const express = require('express');
const router = express.Router();
const activityController = require('../controllers/activity.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const activityValidation = require('../validations/activity.validation');

/**
 * @swagger
 * tags:
 *   name: Activities
 *   description: Child activity tracking
 */
/**
 * @swagger
 * /activities/{childId}:
 *   get:
 *     summary: Get activities for a child
 *     tags: [Activities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: childId
 *         required: true
 *         schema:
 *           type: string
 *         description: Child user ID
 *     responses:
 *       200:
 *         description: List of activities
 *       404:
 *         description: Child not found
 */
router.get('/:childId', authenticate, activityController.getByChild);
/**
 * @swagger
 * /activities:
 *   post:
 *     summary: Create an activity
 *     tags: [Activities]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ActivityCreate'
 *     responses:
 *       201:
 *         description: Activity created
 *       400:
 *         description: Validation error
 */
router.post('/', authenticate, validate(activityValidation.create), activityController.create);

module.exports = router; 