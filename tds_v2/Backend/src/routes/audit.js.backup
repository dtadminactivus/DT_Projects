import express from 'express';
import { AuditLog, User, Project } from '../models/index.js';
import { authenticate, requireSuperAdmin } from '../middleware/auth.js';
import { Op } from 'sequelize';

const router = express.Router({ mergeParams: true });

router.use(authenticate);

// Get audit logs for a specific project - mounted at /api/projects/:projectId/audit
router.get('/audit', async (req, res) => {
  try {
    // When mounted at /api/projects/:projectId, the projectId is in req.params
    // When called directly with ?projectId=, it's in req.query
    const projectId = req.params.projectId || req.query.projectId;
    
    if (!projectId) {
      return res.status(400).json({ error: 'Project ID is required' });
    }

    const { entityType, entityId, action, userId, startDate, endDate, limit = 100, offset = 0 } = req.query;

    const where = { projectId };

    // Apply filters
    if (entityType) where.entityType = entityType;
    if (entityId) where.entityId = entityId;
    if (action) where.action = action;
    if (userId) where.userId = userId;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt[Op.gte] = new Date(startDate);
      if (endDate) where.createdAt[Op.lte] = new Date(endDate);
    }

    const auditLogs = await AuditLog.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      total: auditLogs.count,
      logs: auditLogs.rows,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  } catch (error) {
    console.error('Get audit logs error:', error);
    res.status(500).json({ error: 'Failed to fetch audit logs' });
  }
});

// Get all system audit logs (Super Admin only) - mounted at /api/audit/system/all
router.get('/system/all', requireSuperAdmin, async (req, res) => {
  try {
    const { entityType, action, userId, startDate, endDate, limit = 100, offset = 0 } = req.query;

    const where = {};

    // Apply filters
    if (entityType) where.entityType = entityType;
    if (action) where.action = action;
    if (userId) where.userId = userId;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt[Op.gte] = new Date(startDate);
      if (endDate) where.createdAt[Op.lte] = new Date(endDate);
    }

    const auditLogs = await AuditLog.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email']
        },
        {
          model: Project,
          as: 'project',
          attributes: ['id', 'name', 'projectCode'],
          required: false
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      total: auditLogs.count,
      logs: auditLogs.rows,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  } catch (error) {
    console.error('Get system audit logs error:', error);
    res.status(500).json({ error: 'Failed to fetch system audit logs' });
  }
});

// Get user activity (Super Admin only)
router.get('/user/:userId/activity', requireSuperAdmin, async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit = 50, offset = 0 } = req.query;

    const auditLogs = await AuditLog.findAndCountAll({
      where: { userId },
      include: [
        {
          model: Project,
          as: 'project',
          attributes: ['id', 'name', 'projectCode'],
          required: false
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      total: auditLogs.count,
      logs: auditLogs.rows,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  } catch (error) {
    console.error('Get user activity error:', error);
    res.status(500).json({ error: 'Failed to fetch user activity' });
  }
});

export default router;
