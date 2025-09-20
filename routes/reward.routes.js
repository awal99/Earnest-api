const express = require('express');
const router = express.Router();
const rewardController = require('../controllers/reward.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const rewardValidation = require('../validations/reward.validation');

/**
 * @swagger
 * components:
 *   schemas:
 *     Reward:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         name:
 *           type: string
 *         points:
 *           type: number
 *         description:
 *           type: string
 *         icon:
 *           type: object
 *           properties:
 *             type:
 *               type: string
 *             name:
 *               type: string
 *             color:
 *               type: string
 *         cashValue:
 *           type: string
 *         minRedeemAmount:
 *           type: number
 *         charityPartners:
 *           type: array
 *           items:
 *             type: string
 *         status:
 *           type: string
 *           enum: [active, inactive]
 *         type:
 *           type: string
 *           enum: [points, cash, badge]
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     RewardHistory:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         rewardId:
 *           type: string
 *         userId:
 *           type: string
 *         action:
 *           type: string
 *         details:
 *           type: object
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
/**
 * @swagger
 * /rewards:
 *   get:
 *     summary: Get all rewards
 *     tags: [Reward]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of rewards
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Reward'
 *   post:
 *     summary: Create a reward
 *     tags: [Reward]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Reward'
 *     responses:
 *       201:
 *         description: Reward created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Reward'
 */
router.get('/', authenticate, rewardController.getAll);
router.post('/', authenticate, validate(rewardValidation.create), rewardController.create);

/**
 * @swagger
 * /rewards/{id}:
 *   get:
 *     summary: Get a reward by ID (with history)
 *     tags: [Reward]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Reward ID
 *     responses:
 *       200:
 *         description: Reward with history
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Reward'
 *                 - type: object
 *                   properties:
 *                     history:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/RewardHistory'
 *   put:
 *     summary: Update a reward
 *     tags: [Reward]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Reward ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Reward'
 *     responses:
 *       200:
 *         description: Reward updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Reward'
 *   delete:
 *     summary: Delete a reward
 *     tags: [Reward]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Reward ID
 *     responses:
 *       200:
 *         description: Reward deleted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 */
router.get('/:id', authenticate, rewardController.getById);
router.put('/:id', authenticate, validate(rewardValidation.update), rewardController.update);
router.delete('/:id', authenticate, rewardController.remove);

/**
 * @swagger
 * /rewards/{id}/history:
 *   get:
 *     summary: Get reward history by reward ID
 *     tags: [Reward]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Reward ID
 *     responses:
 *       200:
 *         description: List of reward history
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/RewardHistory'
 *       404:
 *         description: Reward not found
 */
router.get('/:id/history', authenticate, rewardController.getHistory);
/**
 * @swagger
 * /rewards/{id}/redeem:
 *   post:
 *     summary: Redeem a reward
 *     tags: [Reward]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Reward ID
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               details:
 *                 type: object
 *     responses:
 *       200:
 *         description: Reward redeemed
 *       400:
 *         description: Validation error
 *       404:
 *         description: Reward not found
 */
router.post('/:id/redeem', authenticate, validate(rewardValidation.redeem), rewardController.redeem);
/**
 * @swagger
 * /rewards/{id}/award:
 *   post:
 *     summary: Award a reward to a user
 *     tags: [Reward]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Reward ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *               details:
 *                 type: object
 *     responses:
 *       200:
 *         description: Reward awarded
 *       400:
 *         description: Validation error
 *       404:
 *         description: Reward not found
 */
router.post('/:id/award', authenticate, validate(rewardValidation.award), rewardController.award);
/**
 * @swagger
 * /rewards/{id}/revoke:
 *   post:
 *     summary: Revoke a reward from a user
 *     tags: [Reward]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Reward ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *               details:
 *                 type: object
 *     responses:
 *       200:
 *         description: Reward revoked
 *       400:
 *         description: Validation error
 *       404:
 *         description: Reward not found
 */
router.post('/:id/revoke', authenticate, validate(rewardValidation.revoke), rewardController.revoke);

module.exports = router; 