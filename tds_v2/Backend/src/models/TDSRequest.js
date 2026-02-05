import { DataTypes } from 'sequelize';
import sequelize from '../database/config.js';

const TDSRequest = sequelize.define('TDSRequest', {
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
  requestNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  version: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  },
  currentStatus: {
    type: DataTypes.ENUM(
      'draft',
      'pending_sme',
      'pending_pm',
      'pending_bh',
      'pending_l1_consultant',
      'pending_l2',
      'pending_l1_final',
      'approved_for_contractor',
      'contractor_signed',
      'documents_uploaded',
      'pending_sme_validation',
      'pending_pm_approval',
      'completed',
      'rejected'
    ),
    defaultValue: 'draft'
  },
  currentAssignedTo: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  createdBy: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  contractorSignedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  completedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  requirementsFileName: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  requirementsFileUrl: {
    type: DataTypes.STRING(1000),
    allowNull: true
  },
  requirementsFileType: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  requirementsFileSize: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  requirementsFilePath: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  bypassL3: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    allowNull: false
  },
  bypassL3SetBy: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  bypassL3SetAt: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'tds_requests',
  timestamps: true
});

export default TDSRequest;
