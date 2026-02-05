import express from 'express';
import { createNotification } from './notifications.js';
import { body, validationResult } from 'express-validator';
import { authenticate, requireSuperAdmin } from '../middleware/auth.js';
import { auditMiddleware } from '../middleware/auditLog.js';
import Project from '../models/Project.js';
import User from '../models/User.js';
import emailService from '../services/emailService.js';

const router = express.Router();

// TDS012: Activate Project (Super Admin only)
router.post(
  '/:id/activate',
  authenticate,
  requireSuperAdmin,
  auditMiddleware('activate_project', 'project'),
  [
    body('approved').isBoolean(),
    body('rejectionReason').optional()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { id } = req.params;
      const { approved, rejectionReason } = req.body;

      const project = await Project.findByPk(id, {
        include: [
          {
            model: User,
            as: 'createdBy',
            attributes: ['id', 'name', 'email']
          },
          {
            model: User,
            as: 'client',
            attributes: ['id', 'name', 'email']
          }
        ]
      });

      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }

      if (project.activationStatus !== 'pending') {
        return res.status(400).json({ 
          error: `Project already ${project.activationStatus}` 
        });
      }

      // Update project activation status
      project.activationStatus = approved ? 'approved' : 'rejected';
      project.status = approved ? 'active' : 'rejected';
      project.activatedBy = req.userId;
      project.activatedAt = new Date();
      
      if (!approved && rejectionReason) {
        project.rejectionReason = rejectionReason;
      }

      await project.save();

      // TDS011 & TDS012: Notify client
      try {
        if (approved) {
          await emailService.sendEmail({
            to: project.client.email,
            subject: `Project "${project.name}" has been activated`,
            html: `
              <h2>Project Activated</h2>
              <p>Dear ${project.client.name},</p>
              <p>Your project "<strong>${project.name}</strong>" (${project.projectCode}) has been activated by the Super Admin.</p>
              <p>You can now proceed with the TDS workflow.</p>
              <p>Best regards,<br/>Digital TDS (URCAP) Team</p>
            `
          });
        } else {
          await emailService.sendEmail({
            to: project.client.email,
            subject: `Project "${project.name}" was not approved`,
            html: `
              <h2>Project Not Approved</h2>
              <p>Dear ${project.client.name},</p>
              <p>Your project "<strong>${project.name}</strong>" (${project.projectCode}) was not approved.</p>
              ${rejectionReason ? `<p><strong>Reason:</strong> ${rejectionReason}</p>` : ''}
              <p>Please contact the administrator for more information.</p>
              <p>Best regards,<br/>Digital TDS (URCAP) Team</p>
            `
          });
        }
      } catch (emailError) {
        console.error('Email notification failed:', emailError);
        // Don't fail the activation if email fails
      }

      res.json({
        message: approved ? 'Project activated successfully' : 'Project rejected',
        project: {
          id: project.id,
          name: project.name,
          activationStatus: project.activationStatus,
          status: project.status,
          activatedAt: project.activatedAt,
          rejectionReason: project.rejectionReason
        }
      });
    } catch (error) {
      console.error('Activate project error:', error);
      res.status(500).json({ error: 'Failed to activate project' });
    }
  }
);

// Get projects pending activation (Super Admin only)
router.get(
  '/pending-activation',
  requireSuperAdmin,
  async (req, res) => {
    try {
      const projects = await Project.findAll({
        where: { activationStatus: 'pending' },
        include: [
          {
            model: User,
            as: 'createdBy',
            attributes: ['id', 'name', 'email']
          },
          {
            model: User,
            as: 'client',
            attributes: ['id', 'name', 'email']
          }
        ],
        order: [['createdAt', 'DESC']]
      });

      res.json({ projects });
    } catch (error) {
      console.error('Fetch pending projects error:', error);
      res.status(500).json({ error: 'Failed to fetch pending projects' });
    }
  }
);

export default router;
