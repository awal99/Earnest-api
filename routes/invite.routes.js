const express = require('express');
const router = express.Router();
const inviteController = require('../controllers/invite.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const inviteValidation = require('../validations/invite.validation');

/**
 * @swagger
 * components:
 *   schemas:
 *     InviteCreate:
 *       type: object
 *       required:
 *         - email
 *         - role
 *       properties:
 *         email:
 *           type: string
 *         role:
 *           type: string
 *           enum: [parent, co-parent, child, nanny]
 *         expiresIn:
 *           type: integer
 *           description: Expiry in ms (optional)
 *     InviteUpdate:
 *       type: object
 *       properties:
 *         status:
 *           type: string
 *           enum: [pending, accepted, declined, expired]
 */

/**
 * @swagger
 * tags:
 *   name: Invites
 *   description: User invite management
 */

/**
 * @swagger
 * /invites:
 *   post:
 *     summary: Send an invite
 *     tags: [Invites]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/InviteCreate'
 *     responses:
 *       201:
 *         description: Invite sent
 *       400:
 *         description: Validation error
 *       409:
 *         description: User already exists
 */

router.post('/', authenticate, validate(inviteValidation.create), inviteController.create);

/**
 * @swagger
 * /invites:
 *   get:
 *     summary: Get all invites
 *     tags: [Invites]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of invites
 */

router.get('/', authenticate, inviteController.getAll);

/**
 * @swagger
 * /invites/{id}:
 *   get:
 *     summary: Get invite by ID
 *     tags: [Invites]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Invite ID
 *     responses:
 *       200:
 *         description: Invite found
 *       404:
 *         description: Invite not found
 */

router.get('/:id', authenticate, inviteController.getById);

/**
 * @swagger
 * /invites/{id}:
 *   put:
 *     summary: Update an invite by ID
 *     tags: [Invites]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Invite ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/InviteUpdate'
 *     responses:
 *       200:
 *         description: Invite updated
 *       404:
 *         description: Invite not found
 */

router.put('/:id', authenticate, validate(inviteValidation.update), inviteController.update);

/**
 * @swagger
 * /invites/{id}:
 *   delete:
 *     summary: Delete an invite by ID
 *     tags: [Invites]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Invite ID
 *     responses:
 *       200:
 *         description: Invite deleted
 *       404:
 *         description: Invite not found
 */

router.delete('/:id', authenticate, inviteController.remove);

module.exports = router; 