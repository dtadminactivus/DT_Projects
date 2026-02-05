export interface User {
  id: string;
  email: string;
  name: string;
  role?: 'CLIENT' | 'CONTRACTOR' | 'CONSULTANT' | 'ADMIN';
  isSuperAdmin: boolean;
  isActive: boolean;
  lastLogin?: string;
  phone?: string;
  designation?: string;
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  projectCode: string;
  description?: string;
  status: 'draft' | 'pending_activation' | 'active' | 'rejected' | 'completed' | 'archived';
  superAdminId: string;
  contractorId?: string;
  clientId?: string;
  startDate?: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: User;
  contractor?: User;
  client?: User;
  members?: ProjectMember[];
  workflowConfig?: WorkflowConfig;
  // TDS URCAP Workflow fields
  workflowStatus?: string;
  pendingWithUserId?: string;
  pendingWithRole?: string;
  pendingSince?: string;
  workflowHistory?: any[];
  bypassCLL3?: boolean;
  rejectionReason?: string;
  activatedBy?: string;
  activatedAt?: string;
  // TDS008 & TDS009 fields
  function?: string;
  industryType?: string;
  beverageType?: string;
  functionalDomain?: string[];
}

export interface ProjectMember {
  id: string;
  projectId: string;
  userId: string;
  role: 'PM' | 'SME' | 'BH' | 'L1_APPROVER' | 'L2_APPROVER' | 'L3_APPROVER' | 'CONTRACTOR' | 'CL_L1' | 'CL_L2' | 'CL_L3' | 'CS_L1' | 'CS_L2' | 'CS_L3' | 'CR_L1' | 'CR_L2' | 'CR_L3';
  isActive: boolean;
  createdAt: string;
  user?: User;
}

export interface WorkflowConfig {
  id: string;
  projectId: string;
  requireL2CharterApproval: boolean;
  requireL3CharterApproval: boolean;
  requireBHApproval: boolean;
  requireL1ConsultantApproval: boolean;
  requireL2TDSApproval: boolean;
  requireL3TDSApproval: boolean;
  l1ApproverId?: string;
  l2ApproverId?: string;
  l3ApproverId?: string;
  bhApproverId?: string;
}

export interface ProjectCharter {
  id: string;
  projectId: string;
  version: number;
  content: any;
  currentStatus: 'draft' | 'pending_l2' | 'pending_l3' | 'approved' | 'rejected' | 'activated';
  currentAssignedTo?: string;
  createdBy: string;
  activatedAt?: string;
  createdAt: string;
  updatedAt: string;
  creator?: User;
  assignedTo?: User;
}

export interface TDSRequest {
  id: string;
  projectId: string;
  requestNumber: string;
  title: string;
  description?: string;
  version: number;
  currentStatus: string;
  currentAssignedTo?: string;
  createdBy: string;
  contractorSignedAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
  creator?: User;
  assignedTo?: User;
  documents?: TDSDocument[];
}

export interface TDSDocument {
  id: string;
  tdsId: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  version: number;
  uploadedBy: string;
  status: 'active' | 'superseded' | 'deleted';
  supersededBy?: string;
  createdAt: string;
  uploader?: User;
}

export interface WorkflowState {
  id: string;
  entityType: 'project_charter' | 'tds_request';
  entityId: string;
  fromStatus?: string;
  toStatus: string;
  fromRole?: string;
  toRole?: string;
  action: string;
  comment?: string;
  actorId: string;
  actorRole: string;
  metadata?: any;
  createdAt: string;
  actor?: User;
}

export interface AuditLog {
  id: string;
  projectId?: string;
  entityType: string;
  entityId: string;
  userId: string;
  userRole?: string;
  action: string;
  details?: any;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
  user?: User;
  project?: Project;
}
