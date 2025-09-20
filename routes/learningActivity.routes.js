const express = require('express');
const router = express.Router();
const learningActivityController = require('../controllers/learningActivity.controller');
const { authenticate, isAdmin } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
// TODO: Add learningActivity validation when available

/**
 * @swagger
 * tags:
 *   name: LearningActivities
 *   description: Learning materials managed by admins
 */
/**
 * @swagger
 * /learning-activities:
 *   get:
 *     summary: List all learning activities
 *     tags: [LearningActivities]
 *     responses:
 *       200:
 *         description: List of learning activities
 *   post:
 *     summary: Create a new learning activity (admin only)
 *     tags: [LearningActivities]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               coverImage:
 *                 type: string
 *               document:
 *                 type: object
 *                 properties:
 *                   title:
 *                     type: string
 *                   url:
 *                     type: string
 *                   description:
 *                     type: string
 *               questions:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     questionText:
 *                       type: string
 *                     options:
 *                       type: array
 *                       items:
 *                         type: string
 *                     correctAnswer:
 *                       type: string
 *               attachments:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Created
 *       403:
 *         description: Admin access required
 */
router.get('/', learningActivityController.getAll);
router.post('/', authenticate, isAdmin, learningActivityController.create);
/**
 * @swagger
 * /learning-activities/{id}:
 *   get:
 *     summary: Get a learning activity by ID
 *     tags: [LearningActivities]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Activity ID
 *     responses:
 *       200:
 *         description: Learning activity
 *       404:
 *         description: Not found
 *   put:
 *     summary: Update a learning activity (admin only)
 *     tags: [LearningActivities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Activity ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Updated
 *       404:
 *         description: Not found
 *       403:
 *         description: Admin access required
 *   delete:
 *     summary: Delete a learning activity (admin only)
 *     tags: [LearningActivities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Activity ID
 *     responses:
 *       200:
 *         description: Deleted
 *       404:
 *         description: Not found
 *       403:
 *         description: Admin access required
 */
router.get('/:id', learningActivityController.getById);
router.put('/:id', authenticate, isAdmin, learningActivityController.update);
router.delete('/:id', authenticate, isAdmin, learningActivityController.remove);

module.exports = router; 