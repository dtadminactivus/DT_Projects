import { DataTypes } from 'sequelize';
import sequelize from '../database/config.js';

const WorkflowState = sequelize.define('WorkflowState', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  entityType: {
    type: DataTypes.ENUM('project_charter', 'tds_request'),
    allowNull: false
  },
  entityId: {
    type: DataTypes.UUID,
    allowNull: false,
    comment: 'ID of ProjectCharter or TDSRequest'
  },
  fromStatus: {
    type: DataTypes.STRING,
    allowNull: true
  },
  toStatus: {
    type: DataTypes.STRING,
    allowNull: false
  },
  fromRole: {
    type: DataTypes.STRING,
    allowNull: true
  },
  toRole: {
    type: DataTypes.STRING,
    allowNull: true
  },
  action: {
    type: DataTypes.ENUM(
      'submit',
      'approve',
      'reject',
      'amend',
      'resubmit',
      'validate',
      'sign',
      'upload',
      'complete'
    ),
    allowNull: false
  },
  comment: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  actorId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  actorRole: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'Role of actor at time of action'
  },
  metadata: {
    type: DataTypes.JSONB,
    allowNull: true,
    comment: 'Additional context like file references, rejection reasons, etc.'
  }
}, {
  tableName: 'workflow_states',
  timestamps: true,
  updatedAt: false
});

export default WorkflowState;
