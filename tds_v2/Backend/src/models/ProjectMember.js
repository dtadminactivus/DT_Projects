import { DataTypes } from 'sequelize';
import sequelize from '../database/config.js';

const ProjectMember = sequelize.define('ProjectMember', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  projectId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'projects',
      key: 'id'
    }
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  role: {
    type: DataTypes.ENUM(
      'PM',           // Project Manager
      'SME',          // Subject Matter Expert
      'BH',           // Business Head
      'L1_APPROVER',  // Level 1 Approver
      'L2_APPROVER',  // Level 2 Approver
      'L3_APPROVER',  // Level 3 Approver
      'CONTRACTOR',   // Contractor
      // TDS010: New stakeholder roles
      'CL_L1',        // Client Level 1
      'CL_L2',        // Client Level 2
      'CL_L3',        // Client Level 3
      'CS_L1',        // Consultant Level 1 (SME)
      'CS_L2',        // Consultant Level 2 (PM)
      'CS_L3',        // Consultant Level 3 (BH & BU)
      'CR_L1',        // Contractor Level 1
      'CR_L2',        // Contractor Level 2
      'CR_L3'         // Contractor Level 3
    ),
    allowNull: false
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'project_members',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['projectId', 'userId', 'role']
    }
  ]
});

export default ProjectMember;
