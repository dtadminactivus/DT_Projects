import { DataTypes } from 'sequelize';
import sequelize from '../database/config.js';

const TDSDocument = sequelize.define('TDSDocument', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  tdsId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'tds_requests',
      key: 'id'
    }
  },
  fileName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  fileUrl: {
    type: DataTypes.TEXT,
    allowNull: false,
    comment: 'Azure Blob Storage URL'
  },
  fileSize: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  version: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  },
  uploadedBy: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: 'active',
    allowNull: false
  },
  supersededBy: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'tds_documents',
      key: 'id'
    }
  }
}, {
  tableName: 'tds_documents',
  timestamps: true,
  updatedAt: false
});

export default TDSDocument;
