import { DataTypes } from 'sequelize';
import sequelize from '../database/config.js';

const WorkflowConfig = sequelize.define('WorkflowConfig', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  projectId: {
    type: DataTypes.UUID,
    allowNull: false,
    unique: true,
    references: {
      model: 'projects',
      key: 'id'
    }
  },
  // Charter Approval Config
  requireL2CharterApproval: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  requireL3CharterApproval: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  // TDS Approval Config
  requireBHApproval: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  requireL1ConsultantApproval: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  requireL2TDSApproval: {
    type: DataTypes.BOOLEAN,
    defaultValue: false // Optional by default
  },
  requireL3TDSApproval: {
    type: DataTypes.BOOLEAN,
    defaultValue: false // Optional by default
  },
  // TDS018: L2 can bypass L3
  bypassL3AfterL2: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  // Assigned Approvers (nullable for optional levels)
  l1ApproverId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  l2ApproverId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  l3ApproverId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  bhApproverId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  }
}, {
  tableName: 'workflow_configs',
  timestamps: true
});

export default WorkflowConfig;
