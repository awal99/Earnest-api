const express = require('express');
const router = express.Router();
const balanceController = require('../controllers/balance.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const balanceValidation = require('../validations/balance.validation');

/**
 * @swagger
 * components:
 *   schemas:
 *     BalanceCreate:
 *       type: object
 *       required:
 *         - userId
 *       properties:
 *         userId:
 *           type: string
 *         allowance:
 *           type: number
 *         balance:
 *           type: number
 *         spendingLimit:
 *           type: number
 *         lastActivity:
 *           type: string
 *           format: date-time
 *         currentBalance:
 *           type: number
 *         weeklySpending:
 *           type: number
 *         savings:
 *           type: number
 *     BalanceUpdate:
 *       type: object
 *       properties:
 *         allowance:
 *           type: number
 *         balance:
 *           type: number
 *         spendingLimit:
 *           type: number
 *         lastActivity:
 *           type: string
 *           format: date-time
 *         currentBalance:
 *           type: number
 *         weeklySpending:
 *           type: number
 *         savings:
 *           type: number
 */

/**
 * @swagger
 * tags:
 *   name: Balances
 *   description: Balance management
 */

/**
 * @swagger
 * /balances:
 *   get:
 *     summary: Get all balances (paginated)
 *     tags: [Balances]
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
 *         description: List of balances
 *       400:
 *         description: Validation error
 */
router.get('/', authenticate, validate(balanceValidation.pagination, 'query'), balanceController.getAll);

/**
 * @swagger
 * /balances/{childId}:
 *   get:
 *     summary: Get balance by childId
 *     tags: [Balances]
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
 *         description: Balance found
 *       404:
 *         description: Balance not found
 */
router.get('/:childId', authenticate, balanceController.getByChild);

/**
 * @swagger
 * /balances:
 *   post:
 *     summary: Create a balance
 *     tags: [Balances]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BalanceCreate'
 *     responses:
 *       201:
 *         description: Balance created
 *       400:
 *         description: Validation error
 *       409:
 *         description: Balance already exists
 */
router.post('/', authenticate, validate(balanceValidation.create), balanceController.create);

/**
 * @swagger
 * /balances/{childId}:
 *   put:
 *     summary: Update a balance by childId
 *     tags: [Balances]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: childId
 *         required: true
 *         schema:
 *           type: string
 *         description: Child user ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BalanceUpdate'
 *     responses:
 *       200:
 *         description: Balance updated
 *       404:
 *         description: Balance not found
 */
router.put('/:childId', authenticate, validate(balanceValidation.update), balanceController.update);

/**
 * @swagger
 * /balances/{childId}:
 *   delete:
 *     summary: Delete a balance by childId
 *     tags: [Balances]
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
 *         description: Balance deleted
 *       404:
 *         description: Balance not found
 */
router.delete('/:childId', authenticate, balanceController.remove);

/**
 * @swagger
 * /balances/parent/{parentId}/children:
 *   get:
 *     summary: Get balances of all children for a parent
 *     tags: [Balances]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: parentId
 *         required: true
 *         schema:
 *           type: string
 *         description: Parent user ID
 *     responses:
 *       200:
 *         description: List of balances for children
 *       400:
 *         description: Validation error
 */
router.get('/parent/:parentId/children', authenticate, balanceController.getByParent);

module.exports = router; 