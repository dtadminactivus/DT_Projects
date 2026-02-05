import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { Project, User, ProjectMember, AuditLog, Notification } from '../models/index.js';
import { Op } from 'sequelize';
import emailService from '../services/emailService.js';

const router = express.Router();

// Helper to log workflow action
const logWorkflowAction = async (project, action, userId, details = {}) => {
  const history = project.workflowHistory || [];
  history.push({
    action,
    userId,
    timestamp: new Date().toISOString(),
    previousStatus: project.workflowStatus,
    ...details
  });
  project.workflowHistory = history;
  
  // Create audit log
  try {
    await AuditLog.create({
      projectId: project.id,
      userId: userId,
      action: action.toLowerCase(),
      entityType: 'project_workflow',
      entityId: project.id,
      details: {
        description: `Workflow ${action}: ${details.comments || details.reason || ''}`,
        previousStatus: project.workflowStatus,
        newStatus: details.newStatus,
        ...details
      }
    });
  } catch (e) {
    console.error('Audit log error:', e.message);
  }
  
  await project.save();
};

// Helper to create notification
const createWorkflowNotification = async (userId, projectId, message, type = 'status_change') => {
  try {
    await Notification.create({
      userId,
      projectId,
      message,
      type,
      read: false
    });
  } catch (e) {
    console.error('Notification error:', e.message);
  }
};

// Helper functions
const getRoleDisplayName = (role) => {
  const roleNames = {
    'CL_L1': 'Client L1',
    'CL_L2': 'Client L2',
    'CL_L3': 'Client L3',
    'CS_L1': 'Consultant L1 (SME)',
    'CS_L2': 'Consultant L2 (PM)',
    'CS_L3': 'Consultant L3 (BH)',
    'CR_L1': 'Contractor L1',
    'CR_L2': 'Contractor L2',
    'CR_L3': 'Contractor L3',
    'PM': 'Project Manager',
    'SME': 'Subject Matter Expert',
    'BH': 'Business Head'
  };
  return roleNames[role] || role;
};

const getPendingDuration = (pendingSince) => {
  if (!pendingSince) return 'N/A';
  const now = new Date();
  const since = new Date(pendingSince);
  const diffMs = now - since;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  
  if (diffDays > 0) {
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ${diffHours} hour${diffHours !== 1 ? 's' : ''}`;
  }
  if (diffHours > 0) {
    return `${diffHours} hour${diffHours !== 1 ? 's' : ''}`;
  }
  return 'Just now';
};

const getStatusDisplayName = (status) => {
  const names = {
    'CREATED': 'Project Created',
    'PENDING_CL_L2_VALIDATION': 'Pending Client L2 Validation',
    'CL_L2_APPROVED': 'Client L2 Approved',
    'CL_L2_REJECTED': 'Client L2 Rejected',
    'PENDING_CS_L2_ACTIVATION': 'Pending Consultant L2 Activation',
    'ACTIVATED': 'Project Activated',
    'TDS_PREPARATION': 'TDS Preparation (SME)',
    'PENDING_CS_L2_TDS_REVIEW': 'Pending PM TDS Review',
    'PENDING_CS_L3_TDS_REVIEW': 'Pending BH TDS Review',
    'PENDING_CL_L1_TDS_APPROVAL': 'Pending Client L1 TDS Approval',
    'PENDING_CL_L2_TDS_APPROVAL': 'Pending Client L2 TDS Approval',
    'PENDING_CL_L3_TDS_APPROVAL': 'Pending Client L3 TDS Approval',
    'TDS_APPROVED': 'TDS Approved',
    'PENDING_CR_L1_DOCUMENT': 'Pending Contractor Document Upload',
    'PENDING_CS_L1_DOC_REVIEW': 'Pending SME Document Review',
    'PENDING_CS_L3_DOC_REVIEW': 'Pending BH Document Review',
    'PENDING_CS_L2_DOC_APPROVAL': 'Pending PM Document Approval',
    'PENDING_CR_L3_ACCEPTANCE': 'Pending Contractor L3 Purchase Acceptance',
    'PENDING_CR_L1_FINAL_UPLOAD': 'Pending Final Document Upload',
    'COMPLETED': 'Completed'
  };
  return names[status] || status;
};

const getNextAction = (status) => {
  const actions = {
    'CREATED': 'Submit for Client L2 Validation',
    'PENDING_CL_L2_VALIDATION': 'Client L2 needs to validate and approve',
    'CL_L2_APPROVED': 'Consultant L2 needs to activate project',
    'PENDING_CS_L2_ACTIVATION': 'Consultant L2 needs to activate project',
    'ACTIVATED': 'SME needs to prepare TDS',
    'TDS_PREPARATION': 'SME preparing TDS',
    'PENDING_CS_L2_TDS_REVIEW': 'PM needs to review TDS',
    'PENDING_CS_L3_TDS_REVIEW': 'BH needs to review TDS',
    'PENDING_CL_L1_TDS_APPROVAL': 'Client L1 needs to approve TDS',
    'PENDING_CL_L2_TDS_APPROVAL': 'Client L2 needs to approve TDS',
    'PENDING_CL_L3_TDS_APPROVAL': 'Client L3 needs to approve TDS',
    'TDS_APPROVED': 'Contractor L1 needs to upload documents',
    'PENDING_CR_L1_DOCUMENT': 'Contractor L1 uploading documents',
    'PENDING_CS_L1_DOC_REVIEW': 'SME needs to review documents',
    'PENDING_CS_L3_DOC_REVIEW': 'BH needs to review documents',
    'PENDING_CS_L2_DOC_APPROVAL': 'PM needs to approve documents',
    'PENDING_CR_L3_ACCEPTANCE': 'Contractor L3 needs to accept for purchase',
    'PENDING_CR_L1_FINAL_UPLOAD': 'Contractor L1 needs to upload order confirmation & LR',
    'COMPLETED': 'Process completed'
  };
  return actions[status] || 'Unknown';
};

const getMemberByRole = (members, role) => {
  const member = members?.find(m => m.role === role && m.isActive !== false);
  return member?.user || null;
};

const getNextApprovalState = (project, members) => {
  const status = project.workflowStatus;
  
  const transitions = {
    'CREATED': { status: 'PENDING_CL_L2_VALIDATION', role: 'CL_L2' },
    'PENDING_CL_L2_VALIDATION': { status: 'PENDING_CS_L2_ACTIVATION', role: 'CS_L2' },
    'CL_L2_APPROVED': { status: 'PENDING_CS_L2_ACTIVATION', role: 'CS_L2' },
    'PENDING_CS_L2_ACTIVATION': { status: 'ACTIVATED', role: 'CS_L1' },
    'ACTIVATED': { status: 'TDS_PREPARATION', role: 'CS_L1' },
    'TDS_PREPARATION': { status: 'PENDING_CS_L2_TDS_REVIEW', role: 'CS_L2' },
    'PENDING_CS_L2_TDS_REVIEW': { status: 'PENDING_CS_L3_TDS_REVIEW', role: 'CS_L3' },
    'PENDING_CS_L3_TDS_REVIEW': { status: 'PENDING_CL_L1_TDS_APPROVAL', role: 'CL_L1' },
    'PENDING_CL_L1_TDS_APPROVAL': { status: 'PENDING_CL_L2_TDS_APPROVAL', role: 'CL_L2' },
    'PENDING_CL_L2_TDS_APPROVAL': { 
      status: project.bypassCLL3 ? 'TDS_APPROVED' : 'PENDING_CL_L3_TDS_APPROVAL', 
      role: project.bypassCLL3 ? 'CR_L1' : 'CL_L3' 
    },
    'PENDING_CL_L3_TDS_APPROVAL': { status: 'TDS_APPROVED', role: 'CR_L1' },
    'TDS_APPROVED': { status: 'PENDING_CR_L1_DOCUMENT', role: 'CR_L1' },
    'PENDING_CR_L1_DOCUMENT': { status: 'PENDING_CS_L1_DOC_REVIEW', role: 'CS_L1' },
    'PENDING_CS_L1_DOC_REVIEW': { status: 'PENDING_CS_L3_DOC_REVIEW', role: 'CS_L3' },
    'PENDING_CS_L3_DOC_REVIEW': { status: 'PENDING_CS_L2_DOC_APPROVAL', role: 'CS_L2' },
    'PENDING_CS_L2_DOC_APPROVAL': { status: 'PENDING_CR_L3_ACCEPTANCE', role: 'CR_L3' },
    'PENDING_CR_L3_ACCEPTANCE': { status: 'PENDING_CR_L1_FINAL_UPLOAD', role: 'CR_L1' },
    'PENDING_CR_L1_FINAL_UPLOAD': { status: 'COMPLETED', role: null }
  };

  const transition = transitions[status];
  if (!transition) return null;

  let pendingUser = null;
  if (transition.role) {
    pendingUser = getMemberByRole(members, transition.role);
  }

  return {
    status: transition.status,
    pendingWithUserId: pendingUser?.id || null,
    pendingWithRole: transition.role
  };
};

const getRejectionState = (project, members) => {
  const status = project.workflowStatus;
  
  const rejectionMap = {
    'PENDING_CL_L2_VALIDATION': { status: 'CL_L2_REJECTED', role: null },
    'PENDING_CS_L2_ACTIVATION': { status: 'PENDING_CL_L2_VALIDATION', role: 'CL_L2' },
    'PENDING_CS_L2_TDS_REVIEW': { status: 'TDS_PREPARATION', role: 'CS_L1' },
    'PENDING_CS_L3_TDS_REVIEW': { status: 'PENDING_CS_L2_TDS_REVIEW', role: 'CS_L2' },
    'PENDING_CL_L1_TDS_APPROVAL': { status: 'PENDING_CS_L3_TDS_REVIEW', role: 'CS_L3' },
    'PENDING_CL_L2_TDS_APPROVAL': { status: 'PENDING_CL_L1_TDS_APPROVAL', role: 'CL_L1' },
    'PENDING_CL_L3_TDS_APPROVAL': { status: 'PENDING_CL_L2_TDS_APPROVAL', role: 'CL_L2' },
    'PENDING_CS_L1_DOC_REVIEW': { status: 'PENDING_CR_L1_DOCUMENT', role: 'CR_L1' },
    'PENDING_CS_L3_DOC_REVIEW': { status: 'PENDING_CS_L1_DOC_REVIEW', role: 'CS_L1' },
    'PENDING_CS_L2_DOC_APPROVAL': { status: 'PENDING_CS_L3_DOC_REVIEW', role: 'CS_L3' }
  };

  const rejection = rejectionMap[status] || { status: 'CREATED', role: null };
  
  let pendingUser = null;
  if (rejection.role) {
    pendingUser = getMemberByRole(members, rejection.role);
  }

  return {
    status: rejection.status,
    pendingWithUserId: pendingUser?.id || null,
    pendingWithRole: rejection.role
  };
};

// GET /api/projects/:projectId/workflow-status
router.get('/:projectId/workflow-status', authenticate, async (req, res) => {
  try {
    const { projectId } = req.params;
    
    const project = await Project.findByPk(projectId, {
      include: [
        {
          model: User,
          as: 'pendingWithUser',
          attributes: ['id', 'name', 'email', 'phone']
        },
        {
          model: ProjectMember,
          as: 'members',
          include: [{
            model: User,
            as: 'user',
            attributes: ['id', 'name', 'email', 'phone']
          }]
        }
      ]
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const currentUserId = req.userId;
    const isUserPending = project.pendingWithUserId === currentUserId;

    const workflowInfo = {
      currentStatus: project.workflowStatus || 'CREATED',
      statusDisplayName: getStatusDisplayName(project.workflowStatus || 'CREATED'),
      pendingWith: null,
      pendingDuration: null,
      nextAction: getNextAction(project.workflowStatus || 'CREATED'),
      workflowHistory: project.workflowHistory || [],
      canApprove: isUserPending,
      canReject: isUserPending,
      isCurrentUserPending: isUserPending
    };

    if (project.pendingWithUser) {
      workflowInfo.pendingWith = {
        userId: project.pendingWithUser.id,
        name: project.pendingWithUser.name,
        email: project.pendingWithUser.email,
        phone: project.pendingWithUser.phone || 'N/A',
        role: project.pendingWithRole,
        roleDisplayName: getRoleDisplayName(project.pendingWithRole)
      };
      workflowInfo.pendingDuration = getPendingDuration(project.pendingSince);
    }

    res.json(workflowInfo);
  } catch (error) {
    console.error('Get workflow status error:', error);
    res.status(500).json({ error: 'Failed to get workflow status' });
  }
});

// POST /api/projects/:projectId/workflow/approve
router.post('/:projectId/workflow/approve', authenticate, async (req, res) => {
  try {
    const { projectId } = req.params;
    const { comments } = req.body;
    const userId = req.userId;

    const project = await Project.findByPk(projectId, {
      include: [{
        model: ProjectMember,
        as: 'members',
        include: [{ model: User, as: 'user' }]
      }]
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    if (project.pendingWithUserId !== userId) {
      return res.status(403).json({ error: 'You are not authorized to approve at this stage' });
    }

    const currentUser = await User.findByPk(userId);
    const previousStatus = project.workflowStatus;

    const nextState = getNextApprovalState(project, project.members);
    
    if (!nextState) {
      return res.status(400).json({ error: 'Cannot determine next workflow state' });
    }

    project.workflowStatus = nextState.status;
    project.pendingWithUserId = nextState.pendingWithUserId;
    project.pendingWithRole = nextState.pendingWithRole;
    project.pendingSince = nextState.pendingWithUserId ? new Date() : null;

    if (nextState.status === 'ACTIVATED') {
      project.status = 'active';
      project.activatedBy = userId;
      project.activatedAt = new Date();
    } else if (nextState.status === 'COMPLETED') {
      project.status = 'completed';
    }

    await logWorkflowAction(project, 'APPROVED', userId, {
      newStatus: nextState.status,
      comments,
      approvedBy: currentUser.name
    });

    // Send notification to next person
    if (nextState.pendingWithUserId) {
      const nextUser = await User.findByPk(nextState.pendingWithUserId);
      if (nextUser) {
        await createWorkflowNotification(
          nextUser.id,
          project.id,
          `Project "${project.name}" requires your action: ${getStatusDisplayName(nextState.status)}`,
          'approval_request'
        );
        
        // Send email
        try {
          await emailService.sendEmail({
            to: nextUser.email,
            subject: `Action Required: ${project.name}`,
            html: `<p>Hello ${nextUser.name},</p><p>Project "${project.name}" requires your action.</p><p>Status: ${getStatusDisplayName(nextState.status)}</p>`,
            text: `Project ${project.name} requires your action.`
          });
        } catch (e) {
          console.error('Email error:', e.message);
        }
      }
    }

    res.json({
      message: 'Workflow approved successfully',
      previousStatus,
      newStatus: project.workflowStatus,
      pendingWith: nextState.pendingWithRole ? getRoleDisplayName(nextState.pendingWithRole) : null
    });
  } catch (error) {
    console.error('Workflow approve error:', error);
    res.status(500).json({ error: 'Failed to approve workflow' });
  }
});

// POST /api/projects/:projectId/workflow/reject
router.post('/:projectId/workflow/reject', authenticate, async (req, res) => {
  try {
    const { projectId } = req.params;
    const { reason } = req.body;
    const userId = req.userId;

    if (!reason || reason.trim() === '') {
      return res.status(400).json({ error: 'Rejection reason is required' });
    }

    const project = await Project.findByPk(projectId, {
      include: [{
        model: ProjectMember,
        as: 'members',
        include: [{ model: User, as: 'user' }]
      }]
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    if (project.pendingWithUserId !== userId) {
      return res.status(403).json({ error: 'You are not authorized to reject at this stage' });
    }

    const currentUser = await User.findByPk(userId);
    const previousStatus = project.workflowStatus;

    const rejectionState = getRejectionState(project, project.members);

    project.workflowStatus = rejectionState.status;
    project.pendingWithUserId = rejectionState.pendingWithUserId;
    project.pendingWithRole = rejectionState.pendingWithRole;
    project.pendingSince = rejectionState.pendingWithUserId ? new Date() : null;
    project.rejectionReason = reason;

    if (rejectionState.status === 'CL_L2_REJECTED') {
      project.status = 'rejected';
    }

    await logWorkflowAction(project, 'REJECTED', userId, {
      newStatus: rejectionState.status,
      reason,
      rejectedBy: currentUser.name
    });

    // Notify the person it's sent back to
    if (rejectionState.pendingWithUserId) {
      const nextUser = await User.findByPk(rejectionState.pendingWithUserId);
      if (nextUser) {
        await createWorkflowNotification(
          nextUser.id,
          project.id,
          `Project "${project.name}" has been rejected: ${reason}`,
          'rejection'
        );
        
        try {
          await emailService.sendEmail({
            to: nextUser.email,
            subject: `Action Required: ${project.name} - Rejected`,
            html: `<p>Hello ${nextUser.name},</p><p>Project "${project.name}" has been rejected.</p><p>Reason: ${reason}</p>`,
            text: `Project ${project.name} has been rejected. Reason: ${reason}`
          });
        } catch (e) {
          console.error('Email error:', e.message);
        }
      }
    }

    res.json({
      message: 'Workflow rejected',
      previousStatus,
      newStatus: project.workflowStatus,
      reason
    });
  } catch (error) {
    console.error('Workflow reject error:', error);
    res.status(500).json({ error: 'Failed to reject workflow' });
  }
});

// POST /api/projects/:projectId/workflow/submit - Submit project for approval (start workflow)
router.post('/:projectId/workflow/submit', authenticate, async (req, res) => {
  try {
    const { projectId } = req.params;
    const userId = req.userId;

    const project = await Project.findByPk(projectId, {
      include: [{
        model: ProjectMember,
        as: 'members',
        include: [{ model: User, as: 'user' }]
      }]
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    if (project.workflowStatus !== 'CREATED') {
      return res.status(400).json({ error: 'Project has already been submitted' });
    }

    // Find CL_L2 member
    const clL2Member = getMemberByRole(project.members, 'CL_L2');
    
    if (!clL2Member) {
      return res.status(400).json({ error: 'Client L2 stakeholder must be assigned before submitting' });
    }

    project.workflowStatus = 'PENDING_CL_L2_VALIDATION';
    project.pendingWithUserId = clL2Member.id;
    project.pendingWithRole = 'CL_L2';
    project.pendingSince = new Date();
    project.status = 'pending_activation';

    await logWorkflowAction(project, 'SUBMITTED', userId, {
      newStatus: 'PENDING_CL_L2_VALIDATION'
    });

    // Notify CL_L2
    await createWorkflowNotification(
      clL2Member.id,
      project.id,
      `New project "${project.name}" requires your validation`,
      'approval_request'
    );

    res.json({
      message: 'Project submitted for approval',
      newStatus: project.workflowStatus,
      pendingWith: 'Client L2'
    });
  } catch (error) {
    console.error('Workflow submit error:', error);
    res.status(500).json({ error: 'Failed to submit project' });
  }
});

export default router;
