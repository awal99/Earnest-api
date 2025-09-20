const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  role: { type: String, enum: ['parent', 'child', 'co-parent', 'nanny', 'admin'], required: true },
  avatar: String,
  firstName: String,
  lastName: String,
  username: { type: String, unique: true },
  email: { type: String, unique: true },
  dateOfBirth: Date,
  linkedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  preferences: {
    language: String,
    notifications: Boolean,
    currency: String
  },
  isActive: { type: Boolean, default: true },
  refreshToken: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema); 