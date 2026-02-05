import { webcrypto } from 'crypto';
if (!globalThis.crypto) globalThis.crypto = webcrypto;

import { EmailClient } from '@azure/communication-email';
import dotenv from 'dotenv';

dotenv.config();

// Use environment variables instead of hardcoded values
const CONNECTION_STRING = process.env.AZURE_COMMUNICATION_CONNECTION_STRING;
const FROM_ADDRESS = process.env.AZURE_COMMUNICATION_FROM_ADDRESS;
const FRONTEND_URL = process.env.FRONTEND_URL?.replace(/\/+$/, '') || 'http://localhost:3000'?.replace(/\/+$/, '') || 'http://localhost:3000' || 'https://activus-tds-frontend.azurewebsites.net';

if (!CONNECTION_STRING || !FROM_ADDRESS) {
  console.warn('⚠️  Azure Communication Services not configured. Email functionality will be limited.');
}

const emailClient = CONNECTION_STRING ? new EmailClient(CONNECTION_STRING) : null;

if (emailClient) {
  console.log('EmailService initialized with:', FROM_ADDRESS);
}

/**
 * Send a generic email
 */
async function sendEmail({ to, subject, html, text }) {
  if (!emailClient) {
    console.error('Email client not configured');
    return { success: false, error: 'Email service not configured' };
  }

  try {
    console.log('Sending email to:', to, 'from:', FROM_ADDRESS);
    const poller = await emailClient.beginSend({
      senderAddress: FROM_ADDRESS,
      content: { subject, plainText: text || '', html: html || '' },
      recipients: { to: [{ address: to }] }
    });
    const result = await poller.pollUntilDone();
    console.log('Email sent! ID:', result.id);
    return { success: true, messageId: result.id };
  } catch (error) {
    console.error('Email error:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Send invitation email to new user
 */
async function sendInvitationEmail(email, name, inviteToken) {
  const inviteUrl = `${FRONTEND_URL}/accept-invite?token=${inviteToken}`;
  return sendEmail({
    to: email,
    subject: "You're Invited to Activus Digital TDS",
    html: `
      <div style="font-family:Arial;max-width:600px;margin:0 auto">
        <div style="background:#0d9488;padding:30px;text-align:center">
          <h1 style="color:white">Activus Digital TDS</h1>
        </div>
        <div style="padding:30px;background:#f9fafb">
          <h2>Hello ${name},</h2>
          <p>You have been invited to join Activus Digital TDS platform.</p>
          <div style="text-align:center;margin:20px 0">
            <a href="${inviteUrl}" style="background:#0d9488;color:white;padding:12px 30px;text-decoration:none;border-radius:6px;display:inline-block">
              Accept Invitation
            </a>
          </div>
          <p style="color:#666;font-size:12px">This link expires in 24 hours.</p>
        </div>
      </div>
    `,
    text: `Hello ${name}, Visit ${inviteUrl} to accept your invitation to Activus Digital TDS.`
  });
}

/**
 * Send password reset email
 */
async function sendPasswordResetEmail(email, name, resetToken) {
  const resetUrl = `${FRONTEND_URL}/reset-password?token=${resetToken}`;
  return sendEmail({
    to: email,
    subject: 'Password Reset - Activus Digital TDS',
    html: `
      <div style="font-family:Arial;max-width:600px;margin:0 auto">
        <div style="background:#0d9488;padding:30px;text-align:center">
          <h1 style="color:white">Password Reset</h1>
        </div>
        <div style="padding:30px;background:#f9fafb">
          <h2>Hello ${name},</h2>
          <p>Click below to reset your password:</p>
          <div style="text-align:center;margin:20px 0">
            <a href="${resetUrl}" style="background:#0d9488;color:white;padding:12px 30px;text-decoration:none;border-radius:6px;display:inline-block">
              Reset Password
            </a>
          </div>
          <p style="color:#666;font-size:12px">This link expires in 1 hour.</p>
        </div>
      </div>
    `,
    text: `Hello ${name}, Visit ${resetUrl} to reset your password.`
  });
}

/**
 * Send project notification email
 */
async function notifyProjectUpdate({ recipientEmail, recipientName, projectName, projectCode, updateType, updateDetails }) {
  return sendEmail({
    to: recipientEmail,
    subject: `${updateType}: ${projectName}`,
    html: `
      <div style="font-family:Arial;max-width:600px;margin:0 auto">
        <div style="background:#0d9488;padding:30px;text-align:center">
          <h1 style="color:white">Activus Digital TDS</h1>
        </div>
        <div style="padding:30px;background:#f9fafb">
          <h2>Hello ${recipientName},</h2>
          <p><strong>${updateType}</strong> for project:</p>
          <div style="background:white;padding:20px;border-left:4px solid #0d9488;margin:20px 0">
            <p style="margin:0"><strong>${projectName}</strong></p>
            <p style="margin:5px 0 0 0;color:#666;font-size:14px">Code: ${projectCode}</p>
          </div>
          <p>${updateDetails}</p>
          <div style="text-align:center;margin:20px 0">
            <a href="${FRONTEND_URL}/projects" style="background:#0d9488;color:white;padding:12px 30px;text-decoration:none;border-radius:6px;display:inline-block">
              View Project
            </a>
          </div>
        </div>
      </div>
    `,
    text: `${updateType} for ${projectName} (${projectCode}): ${updateDetails}`
  });
}

// Export as default object with all methods
const emailService = {
  sendEmail,
  sendInvitationEmail,
  sendPasswordResetEmail,
  notifyProjectUpdate
};

export default emailService;

// Also export individual functions for backward compatibility
export { sendEmail, sendInvitationEmail, sendPasswordResetEmail, notifyProjectUpdate };
