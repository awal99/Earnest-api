const express = require('express');
const router = express.Router();
const savingGoalController = require('../controllers/savingGoal.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const savingValidation = require('../validations/saving.validation');

/**
 * @swagger
 * components:
 *   schemas:
 *     SavingCreate:
 *       type: object
 *       required:
 *         - userId
 *         - title
 *         - targetAmount
 *       properties:
 *         userId:
 *           type: string
 *         title:
 *           type: string
 *         description:
 *           type: string
 *         targetAmount:
 *           type: number
 *         currentAmount:
 *           type: number
 *         deadline:
 *           type: string
 *           format: date
 *         status:
 *           type: string
 *         icon:
 *           type: object
 *           properties:
 *             name:
 *               type: string
 *             library:
 *               type: string
 *     SavingUpdate:
 *       type: object
 *       properties:
 *         title:
 *           type: string
 *         description:
 *           type: string
 *         targetAmount:
 *           type: number
 *         currentAmount:
 *           type: number
 *         deadline:
 *           type: string
 *           format: date
 *         status:
 *           type: string
 *         icon:
 *           type: object
 *           properties:
 *             name:
 *               type: string
 *             library:
 *               type: string
 *     SavingDeposit:
 *       type: object
 *       required:
 *         - userId
 *         - savingId
 *         - amount
 *       properties:
 *         userId:
 *           type: string
 *         savingId:
 *           type: string
 *         amount:
 *           type: number
 *         description:
 *           type: string
 *         note:
 *           type: string
 *         date:
 *           type: string
 *           format: date-time
 *     SavingWithdraw:
 *       type: object
 *       required:
 *         - userId
 *         - savingId
 *         - amount
 *       properties:
 *         userId:
 *           type: string
 *         savingId:
 *           type: string
 *         amount:
 *           type: number
 *         description:
 *           type: string
 *         note:
 *           type: string
 *         date:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * tags:
 *   name: Savings
 *   description: Savings goals management
 */

/**
 * @swagger
 * /saving-goals:
 *   get:
 *     summary: Get all savings goals (paginated)
 *     tags: [Savings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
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
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *         description: Filter by userId
 *     responses:
 *       200:
 *         description: List of savings goals
 *       400:
 *         description: Validation error
 */
router.get('/', authenticate, validate(savingValidation.pagination, 'query'), savingGoalController.getAll);

/**
 * @swagger
 * /saving-goals/{childId}:
 *   get:
 *     summary: Get savings goals by childId
 *     tags: [Savings]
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
 *         description: List of savings goals
 */
router.get('/:childId', authenticate, savingGoalController.getByChild);

/**
 * @swagger
 * /saving-goals:
 *   post:
 *     summary: Create a savings goal
 *     tags: [Savings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SavingCreate'
 *     responses:
 *       201:
 *         description: Savings goal created
 *       400:
 *         description: Validation error
 */
router.post('/', authenticate, validate(savingValidation.create), savingGoalController.create);

/**
 * @swagger
 * /saving-goals/{id}:
 *   put:
 *     summary: Update a savings goal by ID
 *     tags: [Savings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Savings goal ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SavingUpdate'
 *     responses:
 *       200:
 *         description: Savings goal updated
 *       404:
 *         description: Savings goal not found
 */
router.put('/:id', authenticate, validate(savingValidation.update), savingGoalController.update);

/**
 * @swagger
 * /saving-goals/{id}:
 *   delete:
 *     summary: Delete a savings goal by ID
 *     tags: [Savings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Savings goal ID
 *     responses:
 *       200:
 *         description: Savings goal deleted
 *       404:
 *         description: Savings goal not found
 */
router.delete('/:id', authenticate, savingGoalController.remove);

/**
 * @swagger
 * /saving-goals/deposit:
 *   post:
 *     summary: Deposit funds into a savings goal
 *     tags: [Savings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SavingDeposit'
 *     responses:
 *       201:
 *         description: Deposit successful
 *       400:
 *         description: Validation error
 *       404:
 *         description: Saving goal not found
 */
router.post('/deposit', authenticate, validate(savingValidation.deposit), savingGoalController.deposit);

/**
 * @swagger
 * /saving-goals/withdraw:
 *   post:
 *     summary: Withdraw funds from a savings goal
 *     tags: [Savings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SavingWithdraw'
 *     responses:
 *       201:
 *         description: Withdrawal successful
 *       400:
 *         description: Validation error or insufficient funds
 *       404:
 *         description: Saving goal not found
 */
router.post('/withdraw', authenticate, validate(savingValidation.withdraw), savingGoalController.withdraw);

module.exports = router; 