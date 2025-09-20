const { S3Client, GetObjectCommand } = require('@aws-sdk/client-s3');
require('dotenv').config();

const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  }
});

exports.upload = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }
  
  // Check if file was uploaded to S3 or locally
  if (req.file.location) {
    // S3 upload
    res.status(201).json({
      url: req.file.location,
      key: req.file.key,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size
    });
  } else {
    // Local upload
    res.status(201).json({
      url: `/uploads/${req.file.filename}`,
      filename: req.file.filename,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size
    });
  }
};

exports.download = async (req, res) => {
  const { key } = req.params;
  if (!key) return res.status(400).json({ message: 'File key is required' });
  
  // Check if AWS is configured
  if (process.env.AWS_S3_BUCKET) {
    try {
      const command = new GetObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET,
        Key: key
      });
      const response = await s3Client.send(command);
      response.Body.pipe(res);
    } catch (err) {
      res.status(404).json({ message: 'File not found' });
    }
  } else {
    // Local file download
    const path = require('path');
    const fs = require('fs');
    const filePath = path.join(__dirname, '../uploads', key);
    
    if (fs.existsSync(filePath)) {
      res.download(filePath);
    } else {
      res.status(404).json({ message: 'File not found' });
    }
  }
}; 