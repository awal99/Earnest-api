const mongoose = require('mongoose');

const inviteSchema = new mongoose.Schema({
  email: { type: String, required: true },
  role: { type: String, enum: ['parent', 'co-parent', 'child', 'nanny'], required: true },
  invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending', 'accepted', 'declined', 'expired'], default: 'pending' },
  token: { type: String, required: true },
  expiresAt: { type: Date, required: true },
  acceptedAt: { type: Date }
});

module.exports = mongoose.model('Invite', inviteSchema); 