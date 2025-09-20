const Notification = require('../models/Notification');
const nodemailer = require('nodemailer');
const User = require('../models/User');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

exports.sendNotification = async (userId, type, message, data = {}, actionUrl = '') => {
  // Save notification in DB
  const notification = await Notification.create({ userId, type, message, data, actionUrl });
  // Send email
  const user = await User.findById(userId);
  if (user && user.email) {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: user.email,
      subject: 'Notification',
      text: message + (actionUrl ? `\nAction: ${actionUrl}` : ''),
      html: `<p>${message}</p>${actionUrl ? `<p><a href='${actionUrl}'>Take action</a></p>` : ''}`
    });
  }
  return notification;
}; 