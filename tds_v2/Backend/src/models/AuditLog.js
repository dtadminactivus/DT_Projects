import { DataTypes } from 'sequelize';
import sequelize from '../database/config.js';

const AuditLog = sequelize.define('AuditLog', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  projectId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'projects',
      key: 'id'
    }
  },
  entityType: {
    type: DataTypes.STRING,
    allowNull: true,  // FIXED: Allow null for system-level actions
    comment: 'project, user, project_charter, tds_request, document, etc.'
  },
  entityId: {
    type: DataTypes.UUID,
    allowNull: true   // FIXED: Allow null for system-level actions
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  userRole: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Role of user at time of action (if project-specific)'
  },
  action: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'created, updated, deleted, approved, rejected, invited, etc.'
  },
  details: {
    type: DataTypes.JSONB,
    allowNull: true,
    comment: 'Complete context of the action'
  },
  ipAddress: {
    type: DataTypes.STRING,
    allowNull: true
  },
  userAgent: {
    type: DataTypes.STRING,
    allowNull: true
  }
}, {
  tableName: 'audit_logs',
  timestamps: true,
  updatedAt: false
});

export default AuditLog;
