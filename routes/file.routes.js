const express = require('express');
const router = express.Router();
const fileController = require('../controllers/file.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { uploadSingle } = require('../middlewares/file.middleware');
const { validate } = require('../middlewares/validate.middleware');
const fileValidation = require('../validations/file.validation');

/**
 * @swagger
 * tags:
 *   name: Files
 *   description: File upload and download
 */
/**
 * @swagger
 * /files/upload:
 *   post:
 *     summary: Upload a file
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: File uploaded
 *       400:
 *         description: No file uploaded
 */
router.post('/upload', authenticate, validate(fileValidation.upload), uploadSingle('file'), fileController.upload);
/**
 * @swagger
 * /files/download/{key}:
 *   get:
 *     summary: Download a file by key
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: key
 *         required: true
 *         schema:
 *           type: string
 *         description: File key
 *     responses:
 *       200:
 *         description: File downloaded
 *       404:
 *         description: File not found
 */
router.get('/download/:key', authenticate, fileController.download);

module.exports = router; 