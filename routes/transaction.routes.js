const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transaction.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const transactionValidation = require('../validations/transaction.validation');

/**
 * @swagger
 * components:
 *   schemas:
 *     TransactionAccountTransfer:
 *       type: object
 *       required:
 *         - fromUserId
 *         - toUserId
 *         - amount
 *         - fromAccount
 *         - toAccount
 *       properties:
 *         fromUserId:
 *           type: string
 *         toUserId:
 *           type: string
 *         amount:
 *           type: number
 *         fromAccount:
 *           type: string
 *           enum: [checking, savings]
 *         toAccount:
 *           type: string
 *           enum: [checking, savings]
 *         description:
 *           type: string
 *         note:
 *           type: string
 *         date:
 *           type: string
 *           format: date-time
 *     TransactionSpend:
 *       type: object
 *       required:
 *         - userId
 *         - amount
 *       properties:
 *         userId:
 *           type: string
 *         amount:
 *           type: number
 *         description:
 *           type: string
 *         category:
 *           type: string
 *         note:
 *           type: string
 *         date:
 *           type: string
 *           format: date-time
 *     TransactionTransfer:
 *       type: object
 *       required:
 *         - fromUserId
 *         - toUserId
 *         - amount
 *       properties:
 *         fromUserId:
 *           type: string
 *         toUserId:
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
 *     TransactionCreate:
 *       type: object
 *       required:
 *         - userId
 *         - type
 *         - amount
 *       properties:
 *         userId:
 *           type: string
 *         type:
 *           type: string
 *           enum: [deposit, withdrawal, income, expense]
 *         amount:
 *           type: number
 *         description:
 *           type: string
 *         category:
 *           type: string
 *         date:
 *           type: string
 *           format: date-time
 *         icon:
 *           type: string
 *         note:
 *           type: string
 *         source:
 *           type: string
 *         status:
 *           type: string
 *           enum: [successful, unsuccessful]
 *     TransactionUpdate:
 *       type: object
 *       properties:
 *         type:
 *           type: string
 *           enum: [deposit, withdrawal, income, expense]
 *         amount:
 *           type: number
 *         description:
 *           type: string
 *         category:
 *           type: string
 *         date:
 *           type: string
 *           format: date-time
 *         icon:
 *           type: string
 *         note:
 *           type: string
 *         source:
 *           type: string
 *         status:
 *           type: string
 *           enum: [successful, unsuccessful]
 */

/**
 * @swagger
 * tags:
 *   name: Transactions
 *   description: Transaction management
 */

/**
 * @swagger
 * /transactions:
 *   get:
 *     summary: Get all transactions (paginated)
 *     tags: [Transactions]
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
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [deposit, withdrawal, income, expense]
 *         description: Filter by transaction type
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [successful, unsuccessful]
 *         description: Filter by status
 *     responses:
 *       200:
 *         description: List of transactions
 *       400:
 *         description: Validation error
 */
router.get('/', authenticate, validate(transactionValidation.pagination, 'query'), transactionController.getAll);

/**
 * @swagger
 * /transactions/{id}:
 *   get:
 *     summary: Get transaction by ID
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Transaction ID
 *     responses:
 *       200:
 *         description: Transaction found
 *       404:
 *         description: Transaction not found
 */
router.get('/:id', authenticate, transactionController.getById);

/**
 * @swagger
 * /transactions:
 *   post:
 *     summary: Create a transaction
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TransactionCreate'
 *     responses:
 *       201:
 *         description: Transaction created
 *       400:
 *         description: Validation error
 */
router.post('/', authenticate, validate(transactionValidation.create), transactionController.create);

/**
 * @swagger
 * /transactions/{id}:
 *   put:
 *     summary: Update a transaction by ID
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Transaction ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TransactionUpdate'
 *     responses:
 *       200:
 *         description: Transaction updated
 *       404:
 *         description: Transaction not found
 */
router.put('/:id', authenticate, validate(transactionValidation.update), transactionController.update);

/**
 * @swagger
 * /transactions/{id}:
 *   delete:
 *     summary: Delete a transaction by ID
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Transaction ID
 *     responses:
 *       200:
 *         description: Transaction deleted
 *       404:
 *         description: Transaction not found
 */
router.delete('/:id', authenticate, transactionController.remove);

/**
 * @swagger
 * /transactions/transfer:
 *   post:
 *     summary: Transfer funds from parent to child
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TransactionTransfer'
 *     responses:
 *       201:
 *         description: Transfer successful
 *       400:
 *         description: Validation error or insufficient balance
 *       404:
 *         description: Parent or child not found
 */
router.post('/transfer', authenticate, validate(transactionValidation.transfer), transactionController.transfer);

/**
 * @swagger
 * /transactions/spend:
 *   post:
 *     summary: Record an expense from a user's checking account
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TransactionSpend'
 *     responses:
 *       201:
 *         description: Expense recorded
 *       400:
 *         description: Validation error or insufficient balance
 *       404:
 *         description: User not found
 */
router.post('/spend', authenticate, validate(transactionValidation.spend), transactionController.spend);

/**
 * @swagger
 * /transactions/account-transfer:
 *   post:
 *     summary: Transfer funds from parent checking/savings to child checking/savings
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TransactionAccountTransfer'
 *     responses:
 *       201:
 *         description: Account transfer successful
 *       400:
 *         description: Validation error or insufficient funds
 *       404:
 *         description: Parent or child not found
 */
router.post('/account-transfer', authenticate, validate(transactionValidation.accountTransfer), transactionController.accountTransfer);

module.exports = router; 