import { DataTypes } from 'sequelize';
import sequelize from '../database/config.js';

const Project = sequelize.define('Project', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  projectCode: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  superAdminId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  // TDS URCAP Workflow Status
  workflowStatus: {
    type: DataTypes.ENUM(
      'CREATED',                    // SA created project
      'PENDING_CL_L2_VALIDATION',   // Waiting for Client L2 to validate
      'CL_L2_APPROVED',             // Client L2 approved
      'CL_L2_REJECTED',             // Client L2 rejected
      'PENDING_CS_L2_ACTIVATION',   // Waiting for Consultant L2 to activate
      'ACTIVATED',                  // Project activated, TDS preparation can begin
      'TDS_PREPARATION',            // CS L1 (SME) preparing TDS
      'PENDING_CS_L2_TDS_REVIEW',   // Waiting for PM to validate TDS
      'PENDING_CS_L3_TDS_REVIEW',   // Waiting for BH to validate TDS
      'PENDING_CL_L1_TDS_APPROVAL', // Waiting for Client L1 approval
      'PENDING_CL_L2_TDS_APPROVAL', // Waiting for Client L2 approval
      'PENDING_CL_L3_TDS_APPROVAL', // Waiting for Client L3 approval (if required)
      'TDS_APPROVED',               // TDS fully approved
      'PENDING_CR_L1_DOCUMENT',     // Waiting for Contractor L1 to upload documents
      'PENDING_CS_L1_DOC_REVIEW',   // Waiting for SME to validate documents
      'PENDING_CS_L3_DOC_REVIEW',   // Waiting for BH to validate documents
      'PENDING_CS_L2_DOC_APPROVAL', // Waiting for PM final approval
      'PENDING_CR_L3_ACCEPTANCE',   // Waiting for Contractor L3 purchase acceptance
      'PENDING_CR_L1_FINAL_UPLOAD', // Waiting for Contractor L1 final upload (order confirmation & LR)
      'COMPLETED'                   // TDS Process completed
    ),
    defaultValue: 'CREATED'
  },
  // Current pending person tracking
  pendingWithUserId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  pendingWithRole: {
    type: DataTypes.STRING,
    allowNull: true
  },
  pendingSince: {
    type: DataTypes.DATE,
    allowNull: true
  },
  // Legacy status for backward compatibility
  status: {
    type: DataTypes.ENUM('draft', 'pending_activation', 'active', 'rejected', 'completed', 'archived'),
    defaultValue: 'draft'
  },
  rejectionReason: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  activatedBy: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  activatedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  startDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  endDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  // TDS008: List of Functions
  function: {
    type: DataTypes.ENUM(
      'Industrial Land Division',
      'A&E Division',
      'PMC Division',
      'D&B Division',
      'Equipment Division',
      'OEM Master Franchise Division',
      'Co-Packing Division'
    ),
    allowNull: true
  },
  // TDS008: Industry Type
  industryType: {
    type: DataTypes.ENUM(
      'Beverages',
      'Active Pharmaceutical Ingredients API',
      'Formulations',
      'Generics',
      'Neutraceutical'
    ),
    allowNull: true
  },
  // TDS009: Beverage Type (for Beverages industry)
  beverageType: {
    type: DataTypes.ENUM('Alcoholic', 'Non-Alcoholic'),
    allowNull: true
  },
  // TDS009: Functional Domain (array of selected modules)
  functionalDomain: {
    type: DataTypes.JSONB,
    allowNull: true,
    defaultValue: []
  },
  // Workflow history
  workflowHistory: {
    type: DataTypes.JSONB,
    allowNull: true,
    defaultValue: []
  },
  // L3 bypass flag
  bypassCLL3: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'projects',
  timestamps: true
});

export default Project;
