import User from './User.js';
import Project from './Project.js';
import ProjectMember from './ProjectMember.js';
import TDSRequest from './TDSRequest.js';
import TDSDocument from './TDSDocument.js';
import WorkflowState from './WorkflowState.js';
import AuditLog from './AuditLog.js';
import WorkflowConfig from './WorkflowConfig.js';
import Notification from './Notification.js';

// Define associations

// User associations
User.hasMany(Project, { foreignKey: 'superAdminId', as: 'createdProjects' });
User.hasMany(ProjectMember, { foreignKey: 'userId', as: 'projectMemberships' });
User.hasMany(TDSRequest, { foreignKey: 'createdBy', as: 'createdTDSRequests' });
User.hasMany(TDSDocument, { foreignKey: 'uploadedBy', as: 'uploadedDocuments' });
User.hasMany(WorkflowState, { foreignKey: 'actorId', as: 'workflowActions' });
User.hasMany(AuditLog, { foreignKey: 'userId', as: 'auditLogs' });
User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' });

// Project associations
Project.belongsTo(User, { foreignKey: 'superAdminId', as: 'createdBy' });
Project.belongsTo(User, { foreignKey: 'contractorId', as: 'contractor' });
Project.belongsTo(User, { foreignKey: 'clientId', as: 'client' });
Project.belongsTo(User, { foreignKey: 'pendingWithUserId', as: 'pendingWithUser' });
Project.belongsTo(User, { foreignKey: 'activatedBy', as: 'activatedByUser' });
Project.hasMany(ProjectMember, { foreignKey: 'projectId', as: 'members' });
Project.hasMany(TDSRequest, { foreignKey: 'projectId', as: 'tdsRequests' });
Project.hasMany(AuditLog, { foreignKey: 'projectId', as: 'auditLogs' });
Project.hasOne(WorkflowConfig, { foreignKey: 'projectId', as: 'workflowConfig' });

// ProjectMember associations
ProjectMember.belongsTo(User, { foreignKey: 'userId', as: 'user' });
ProjectMember.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });

// TDSRequest associations
TDSRequest.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });
TDSRequest.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });
TDSRequest.belongsTo(User, { foreignKey: 'currentAssignedTo', as: 'assignedTo' });
TDSRequest.hasMany(TDSDocument, { foreignKey: 'tdsId', as: 'documents' });

// TDSDocument associations
TDSDocument.belongsTo(TDSRequest, { foreignKey: 'tdsId', as: 'tdsRequest' });
TDSDocument.belongsTo(User, { foreignKey: 'uploadedBy', as: 'uploader' });
TDSDocument.belongsTo(TDSDocument, { foreignKey: 'supersededBy', as: 'supersededByDoc' });

// WorkflowState associations
WorkflowState.belongsTo(User, { foreignKey: 'actorId', as: 'actor' });

// AuditLog associations
AuditLog.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });
AuditLog.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// WorkflowConfig associations
WorkflowConfig.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });
WorkflowConfig.belongsTo(User, { foreignKey: 'l1ApproverId', as: 'l1Approver' });
WorkflowConfig.belongsTo(User, { foreignKey: 'l2ApproverId', as: 'l2Approver' });
WorkflowConfig.belongsTo(User, { foreignKey: 'l3ApproverId', as: 'l3Approver' });
WorkflowConfig.belongsTo(User, { foreignKey: 'bhApproverId', as: 'bhApprover' });

// Notification associations
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Notification.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });

export {
  User,
  Project,
  ProjectMember,
  TDSRequest,
  TDSDocument,
  WorkflowState,
  AuditLog,
  WorkflowConfig,
  Notification
};
