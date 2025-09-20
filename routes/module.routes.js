const express = require('express');
const router = express.Router();
const moduleController = require('../controllers/module.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { isAdmin } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const moduleValidation = require('../validations/module.validation');

/**
 * @swagger
 * tags:
 *   name: Modules
 *   description: Learning module management
 */
/**
 * @swagger
 * /modules:
 *   get:
 *     summary: Get all modules
 *     tags: [Modules]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of modules
 *   post:
 *     summary: Create a module
 *     tags: [Modules]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ModuleCreate'
 *     responses:
 *       201:
 *         description: Module created
 *       400:
 *         description: Validation error
 */
router.get('/', authenticate, moduleController.getAll);
router.post('/', authenticate, isAdmin, validate(moduleValidation.create), moduleController.create);
/**
 * @swagger
 * /modules/{id}:
 *   get:
 *     summary: Get a module by ID
 *     tags: [Modules]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Module ID
 *     responses:
 *       200:
 *         description: Module found
 *       404:
 *         description: Module not found
 *   put:
 *     summary: Update a module
 *     tags: [Modules]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Module ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ModuleUpdate'
 *     responses:
 *       200:
 *         description: Module updated
 *       404:
 *         description: Module not found
 *   delete:
 *     summary: Delete a module
 *     tags: [Modules]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Module ID
 *     responses:
 *       200:
 *         description: Module deleted
 *       404:
 *         description: Module not found
 */
router.get('/:id', authenticate, moduleController.getById);
router.put('/:id', authenticate, isAdmin, validate(moduleValidation.update), moduleController.update);
router.delete('/:id', authenticate, isAdmin, moduleController.remove);
/**
 * @swagger
 * /modules/{id}/quiz:
 *   post:
 *     summary: Submit quiz answers for a module
 *     tags: [Modules]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Module ID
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
 *         description: Quiz graded and attempt recorded
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 attemptId:
 *                   type: string
 *                 score:
 *                   type: number
 *                 maxScore:
 *                   type: number
 *                 gradedAnswers:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       question:
 *                         type: string
 *                       answer:
 *                         type: string
 *                       correct:
 *                         type: boolean
 *                 completed:
 *                   type: boolean
 *       400:
 *         description: Validation error or no quiz available
 *       404:
 *         description: Module not found
 */
router.post('/:id/quiz', authenticate, validate(moduleValidation.submitQuiz), moduleController.submitQuiz);

module.exports = router; 