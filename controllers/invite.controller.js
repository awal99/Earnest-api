const Invite = require('../models/Invite');
const User = require('../models/User');
const crypto = require('crypto');
const notificationService = require('../services/notification.service');

exports.create = async (req, res, next) => {
  try {
    const { email, role, expiresIn } = req.body;
    const invitedBy = req.user.id;
    if (!email || !role) {
      return res.status(400).json({ message: 'Email and role are required.' });
    }
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'User with this email already exists.' });
    }
    // Generate invite token
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + (expiresIn || 7 * 24 * 60 * 60 * 1000)); // default 7 days
    const invite = await Invite.create({
      email,
      role,
      invitedBy,
      token,
      expiresAt
    });
    // Send invite email notification
    const inviter = await User.findById(invitedBy);
    const inviteUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/register?token=${token}`;
    
    // Send notification to inviter about successful invite
    await notificationService.sendNotification(
      invitedBy,
      'invite',
      `Invitation sent successfully to ${email} for role: ${role}`,
      { inviteId: invite._id, email, role },
      `/invites/${invite._id}`
    );
    
    // TODO: Send actual invite email to the invited user
    // This would typically be done via email service
    console.log(`Invite sent to ${email}: ${inviteUrl}`);
    
    res.status(201).json({ invite });
  } catch (err) {
    next(err);
  }
};

exports.getAll = async (req, res, next) => {
  try {
    const invites = await Invite.find();
    res.json(invites);
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const invite = await Invite.findById(req.params.id);
    if (!invite) return res.status(404).json({ message: 'Invite not found' });
    res.json(invite);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const invite = await Invite.findById(id);
    if (!invite) return res.status(404).json({ message: 'Invite not found' });
    
    // Only allow status updates
    if (status && ['pending', 'accepted', 'declined', 'expired'].includes(status)) {
      invite.status = status;
      if (status === 'accepted') {
        invite.acceptedAt = new Date();
      }
      await invite.save();
      
      // Send notification based on status change
      if (status === 'accepted') {
        await notificationService.sendNotification(
          invite.invitedBy,
          'invite',
          `Your invitation to ${invite.email} has been accepted!`,
          { inviteId: invite._id, email: invite.email },
          `/invites/${invite._id}`
        );
      } else if (status === 'declined') {
        await notificationService.sendNotification(
          invite.invitedBy,
          'invite',
          `Your invitation to ${invite.email} has been declined.`,
          { inviteId: invite._id, email: invite.email },
          `/invites/${invite._id}`
        );
      } else if (status === 'expired') {
        await notificationService.sendNotification(
          invite.invitedBy,
          'invite',
          `Your invitation to ${invite.email} has expired.`,
          { inviteId: invite._id, email: invite.email },
          `/invites/${invite._id}`
        );
      }
    }
    
    res.json(invite);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const invite = await Invite.findByIdAndDelete(req.params.id);
    if (!invite) return res.status(404).json({ message: 'Invite not found' });
    res.json({ message: 'Invite deleted' });
  } catch (err) {
    next(err);
  }
}; 