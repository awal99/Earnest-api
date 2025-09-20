/**
 * @swagger
 * components:
 *   schemas:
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
 *
 * /rewards/{id}/history:
 *   get:
 *     summary: Get history for a reward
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
 *         description: List of reward history
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/RewardHistory'
 *
 * /rewards/{id}/redeem:
 *   post:
 *     summary: Redeem a reward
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
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *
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
 *
 * /rewards/{id}/award:
 *   post:
 *     summary: Award a reward to a user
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
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *               details:
 *                 type: object
 *     responses:
 *       200:
 *         description: Reward awarded
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *
 * /rewards/{id}/revoke:
 *   post:
 *     summary: Revoke a reward from a user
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
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *               details:
 *                 type: object
 *     responses:
 *       200:
 *         description: Reward revoked
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 */
