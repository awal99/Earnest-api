const express = require('express');
const router = express.Router();
const learningAssignmentController = require('../controllers/learningAssignment.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const learningAssignmentValidation = require('../validations/learningAssignment.validation');
// TODO: Add validation imports

/**
 * @swagger
 * tags:
 *   name: LearningAssignments
 *   description: Assignment of learning activities to children by parents
 */
/**
 * @swagger
 * /learning-assignments:
 *   post:
 *     summary: Assign a learning activity to a child (parent only)
 *     tags: [LearningAssignments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               activityId:
 *                 type: string
 *               childId:
 *                 type: string
 *               selectedRewards:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     rewardId:
 *                       type: string
 *                     name:
 *                       type: string
 *                     type:
 *                       type: string
 *                     icon:
 *                       type: string
 *                     value:
 *                       type: string
 *     responses:
 *       201:
 *         description: Assignment created
 *       404:
 *         description: Activity not found
 */
router.post('/', authenticate, validate(learningAssignmentValidation.assign), learningAssignmentController.assign);
/**
 * @swagger
 * /learning-assignments:
 *   get:
 *     summary: List learning assignments (by parent or child)
 *     tags: [LearningAssignments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: parentId
 *         schema:
 *           type: string
 *         description: Filter by parentId
 *       - in: query
 *         name: childId
 *         schema:
 *           type: string
 *         description: Filter by childId
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Page size
 *     responses:
 *       200:
 *         description: List of assignments
 */
router.get('/', authenticate, learningAssignmentController.list);
/**
 * @swagger
 * /learning-assignments/{id}/review:
 *   post:
 *     summary: Parent reviews and approves/rejects a completed assignment
 *     tags: [LearningAssignments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Assignment ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               approved:
 *                 type: boolean
 *               feedback:
 *                 type: string
 *     responses:
 *       200:
 *         description: Assignment reviewed
 *       404:
 *         description: Assignment not found
 *       400:
 *         description: Assignment not completed
 */
router.post('/:id/review', authenticate, validate(learningAssignmentValidation.review), learningAssignmentController.review);
/**
 * @swagger
 * /learning-assignments/{id}:
 *   get:
 *     summary: Get a specific learning assignment (child or parent)
 *     tags: [LearningAssignments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Assignment ID
 *     responses:
 *       200:
 *         description: Assignment details
 *       404:
 *         description: Not found
 */
router.get('/:id', authenticate, learningAssignmentController.getById);
/**
 * @swagger
 * /learning-assignments/{id}/start:
 *   post:
 *     summary: Child starts reading the assigned activity
 *     tags: [LearningAssignments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Assignment ID
 *     responses:
 *       200:
 *         description: Reading started
 *       404:
 *         description: Not found
 *       400:
 *         description: Invalid status
 */
router.post('/:id/start', authenticate, learningAssignmentController.startReading);
/**
 * @swagger
 * /learning-assignments/{id}/finish:
 *   post:
 *     summary: Child finishes reading the assigned activity
 *     tags: [LearningAssignments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Assignment ID
 *     responses:
 *       200:
 *         description: Reading finished
 *       404:
 *         description: Not found
 *       400:
 *         description: Invalid status
 */
router.post('/:id/finish', authenticate, learningAssignmentController.finishReading);
/**
 * @swagger
 * /learning-assignments/{id}/quiz:
 *   post:
 *     summary: Child submits quiz answers for the assignment
 *     tags: [LearningAssignments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Assignment ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               answers:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     question:
 *                       type: string
 *                     answer:
 *                       type: string
 *     responses:
 *       200:
 *         description: Quiz graded
 *       404:
 *         description: Not found
 *       400:
 *         description: No quiz available
 */
router.post('/:id/quiz', authenticate, validate(learningAssignmentValidation.submitQuiz), learningAssignmentController.submitQuiz);

module.exports = router; 