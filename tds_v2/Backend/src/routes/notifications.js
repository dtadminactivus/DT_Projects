import express from 'express';
import { authenticate } from '../middleware/auth.js';

// Lazy load models to avoid circular dependency issues
let Notification, Project;

const router = express.Router();

// Get user notifications
router.get('/', authenticate, async (req, res) => {
  try {
    // Lazy load models
    if (!Notification) {
      const models = await import('../models/index.js');
      Notification = models.Notification;
      Project = models.Project;
    }
    
    // Check if table exists first
    const [tables] = await Notification.sequelize.query(
      `SELECT table_name FROM information_schema.tables WHERE table_name='notifications';`
    );
    
    if (tables.length === 0) {
      // Table doesn't exist yet, return empty array
      console.warn('⚠️ Notifications table does not exist yet');
      return res.json({ notifications: [] });
    }
    
    const notifications = await Notification.findAll({
      where: { userId: req.userId },
      include: [
        {
          model: Project,
          as: 'project',
          attributes: ['id', 'name', 'projectCode'],
          required: false
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: 50
    });

    res.json({ notifications });
  } catch (error) {
    console.error('Get notifications error:', error);
    // Return empty array instead of error to prevent UI issues
    res.json({ notifications: [] });
  }
});

// Mark notification as read
router.patch('/:id/read', authenticate, async (req, res) => {
  try {
    // Lazy load models
    if (!Notification) {
      const models = await import('../models/index.js');
      Notification = models.Notification;
    }
    
    const notification = await Notification.findOne({
      where: {
        id: req.params.id,
        userId: req.userId
      }
    });

    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    await notification.update({ read: true });
    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    console.error('Mark notification read error:', error);
    res.status(500).json({ error: 'Failed to mark notification as read' });
  }
});

// Mark all notifications as read
router.patch('/read-all', authenticate, async (req, res) => {
  try {
    // Lazy load models
    if (!Notification) {
      const models = await import('../models/index.js');
      Notification = models.Notification;
    }
    
    await Notification.update(
      { read: true },
      { where: { userId: req.userId, read: false } }
    );

    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark all notifications read error:', error);
    res.status(500).json({ error: 'Failed to mark notifications as read' });
  }
});

// Helper function to create notifications (used by other routes)
export async function createNotification({ userId, title, message, type, projectId, entityType, entityId }) {
  try {
    // Lazy load models
    if (!Notification) {
      const models = await import('../models/index.js');
      Notification = models.Notification;
    }
    
    await Notification.create({
      userId,
      title: title || 'Notification',
      message,
      type,
      projectId,
      entityType,
      entityId
    });
  } catch (error) {
    console.error('Create notification error:', error);
  }
}

export default router;
