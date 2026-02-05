import express from 'express';
import { body, validationResult } from 'express-validator';
import { User } from '../models/index.js';
import { generateToken, generateInviteToken } from '../middleware/auth.js';
import { sendInvitationEmail, sendPasswordResetEmail } from '../utils/emailService.js';
import { logAudit } from '../middleware/auditLog.js';
import jwt from 'jsonwebtoken';

const router = express.Router();

// Login
router.post('/login', [
  body('email').isEmail(),
  body('password').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    const user = await User.findOne({ where: { email, isActive: true } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (!user.password) {
      return res.status(401).json({ error: 'Please set your password using the invitation link' });
    }

    const isValid = await user.validatePassword(password);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user.id);

    await logAudit({
      entityType: 'user',
      entityId: user.id,
      userId: user.id,
      action: 'login',
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        isSuperAdmin: user.isSuperAdmin
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Accept Invitation (Set Password)
router.post('/accept-invite', [
  body('token').notEmpty(),
  body('password').isLength({ min: 8 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { token, password } = req.body;

    // Find user with this invite token
    const user = await User.findOne({
      where: {
        inviteToken: token,
        isActive: true
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'Invitation not found or already used' });
    }

    // Check if token expired
    if (new Date() > new Date(user.inviteTokenExpiry)) {
      return res.status(400).json({ error: 'Invitation token expired' });
    }

    // Set password
    user.password = password;
    user.inviteToken = null;
    user.inviteTokenExpiry = null;
    await user.save();

    await logAudit({
      entityType: 'user',
      entityId: user.id,
      userId: user.id,
      action: 'accept_invitation',
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });

    res.json({ message: 'Password set successfully. You can now login.' });
  } catch (error) {
    console.error('Accept invite error:', error);
    res.status(500).json({ error: 'Failed to accept invitation' });
  }
});

// Request Password Reset
router.post('/request-reset', [
  body('email').isEmail()
], async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ where: { email, isActive: true } });
    if (!user) {
      // Don't reveal if email exists
      return res.json({ message: 'If the email exists, a reset link will be sent' });
    }

    const resetToken = generateInviteToken();
    const expiryDate = new Date();
    expiryDate.setHours(expiryDate.getHours() + 1); // 1 hour expiry

    user.inviteToken = resetToken;
    user.inviteTokenExpiry = expiryDate;
    await user.save();

    await sendPasswordResetEmail(user.email, user.name, resetToken);

    res.json({ message: 'If the email exists, a reset link will be sent' });
  } catch (error) {
    console.error('Request reset error:', error);
    res.status(500).json({ error: 'Failed to process reset request' });
  }
});

// Reset Password
router.post('/reset-password', [
  body('token').notEmpty(),
  body('password').isLength({ min: 8 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { token, password } = req.body;

    // Find user with this reset token
    const user = await User.findOne({
      where: {
        inviteToken: token,
        isActive: true
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'Reset token not found' });
    }

    if (new Date() > new Date(user.inviteTokenExpiry)) {
      return res.status(400).json({ error: 'Reset token expired' });
    }

    user.password = password;
    user.inviteToken = null;
    user.inviteTokenExpiry = null;
    await user.save();

    await logAudit({
      entityType: 'user',
      entityId: user.id,
      userId: user.id,
      action: 'password_reset',
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });

    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Failed to reset password' });
  }
});

export default router;