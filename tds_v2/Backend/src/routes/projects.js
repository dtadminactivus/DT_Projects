import express from 'express';
import { body, validationResult } from 'express-validator';
import { Project, ProjectMember, User, WorkflowConfig } from '../models/index.js';
import { authenticate, requireSuperAdmin, requireProjectAccess } from '../middleware/auth.js';
import { auditMiddleware } from '../middleware/auditLog.js';
import emailService from '../services/emailService.js';
import { createNotification } from './notifications.js';
import { Op } from 'sequelize';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get all projects (filtered by user access)
router.get('/', async (req, res) => {
  try {
    let projects;

    if (req.user.isSuperAdmin) {
      // Super admin sees all projects
      projects = await Project.findAll({
        include: [
          {
            model: User,
            as: 'createdBy',
            attributes: ['id', 'name', 'email']
          },
          {
            model: User,
            as: 'contractor',
            attributes: ['id', 'name', 'email']
          },
          {
            model: User,
            as: 'client',
            attributes: ['id', 'name', 'email']
          }
        ],
        order: [['createdAt', 'DESC']]
      });
    } else {
      // Regular users see only projects they're members of
      const memberships = await ProjectMember.findAll({
        where: {
          userId: req.userId,
          isActive: true
        },
        attributes: ['projectId']
      });

      const projectIds = memberships.map(m => m.projectId);

      projects = await Project.findAll({
        where: {
          id: {
            [Op.in]: projectIds
          }
        },
        include: [
          {
            model: User,
            as: 'createdBy',
            attributes: ['id', 'name', 'email']
          },
          {
            model: User,
            as: 'contractor',
            attributes: ['id', 'name', 'email']
          },
          {
            model: User,
            as: 'client',
            attributes: ['id', 'name', 'email']
          }
        ],
        order: [['createdAt', 'DESC']]
      });
    }

    res.json(projects);
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

// Get single project with members
router.get('/:projectId', requireProjectAccess([]), async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findByPk(projectId, {
      include: [
        {
          model: User,
          as: 'createdBy',
          attributes: ['id', 'name', 'email']
        },
        {
          model: User,
          as: 'contractor',
          attributes: ['id', 'name', 'email']
        },
        {
          model: User,
          as: 'client',
          attributes: ['id', 'name', 'email']
        },
        {
          model: ProjectMember,
          as: 'members',
          where: { isActive: true },
          required: false,
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'name', 'email']
            }
          ]
        },
        {
          model: WorkflowConfig,
          as: 'workflowConfig'
        }
      ]
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.json(project);
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({ error: 'Failed to fetch project' });
  }
});

// Create project (Super Admin only)
router.post('/', requireSuperAdmin, auditMiddleware('create_project', 'project'), [
  body('name').notEmpty(),
  body('projectCode').notEmpty(),
  body('description').optional(),
  body('startDate').optional().isISO8601(),
  body('endDate').optional().isISO8601(),
  // TDS008 & TDS009: New fields
  body('function').optional(),
  body('industryType').optional(),
  body('beverageType').optional(),
  body('functionalDomain').optional().isArray(),
  // TDS013: Pre-defined modules
  body('predefinedModules').optional().isArray(),
  // TDS010: Stakeholders
  body('stakeholders').isObject(),
  // TDS018: L3 bypass
  body('bypassL3AfterL2').optional().isBoolean()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      name,
      projectCode,
      description,
      startDate,
      endDate,
      function: projectFunction,
      industryType,
      beverageType,
      functionalDomain,
      predefinedModules,
      stakeholders,
      bypassL3AfterL2
    } = req.body;

    // Validate required stakeholders
    if (!stakeholders.CL_L1 || !stakeholders.CS_L1 || !stakeholders.CS_L2 || !stakeholders.CR_L1) {
      return res.status(400).json({ 
        error: 'Client L1, Consultant L1 (SME), Consultant L2 (PM), and Contractor L1 are mandatory' 
      });
    }

    // Check if project code already exists
    const existingProject = await Project.findOne({ where: { projectCode } });
    if (existingProject) {
      return res.status(400).json({ error: 'Project code already exists' });
    }

    // Collect all stakeholder IDs
    const stakeholderIds = Object.values(stakeholders).filter(id => id);

    // Validate all stakeholders exist
    const users = await User.findAll({
      where: { id: stakeholderIds }
    });

    if (users.length !== stakeholderIds.length) {
      return res.status(400).json({ error: 'One or more stakeholders not found' });
    }

    // Check for duplicate users in different roles
    const uniqueUsers = new Set(stakeholderIds);
    if (uniqueUsers.size !== stakeholderIds.length) {
      return res.status(400).json({ error: 'Same user cannot be assigned to multiple roles' });
    }

    // Create project with pending activation status
    const project = await Project.create({
      name,
      projectCode,
      description,
      superAdminId: req.userId,
      contractorId: stakeholders.CR_L1,
      clientId: stakeholders.CL_L1,
      startDate,
      endDate,
      status: 'pending_activation',
      activationStatus: 'pending',
      function: projectFunction,
      industryType,
      beverageType,
      functionalDomain: functionalDomain || [],
      predefinedModules: predefinedModules || []
    });

    // Create project members for all stakeholder roles
    const projectMembers = [];
    
    // Client roles
    if (stakeholders.CL_L1) projectMembers.push({ projectId: project.id, userId: stakeholders.CL_L1, role: 'CL_L1' });
    if (stakeholders.CL_L2) projectMembers.push({ projectId: project.id, userId: stakeholders.CL_L2, role: 'CL_L2' });
    if (stakeholders.CL_L3) projectMembers.push({ projectId: project.id, userId: stakeholders.CL_L3, role: 'CL_L3' });
    
    // Consultant roles
    if (stakeholders.CS_L1) projectMembers.push({ projectId: project.id, userId: stakeholders.CS_L1, role: 'CS_L1' });
    if (stakeholders.CS_L2) projectMembers.push({ projectId: project.id, userId: stakeholders.CS_L2, role: 'CS_L2' });
    if (stakeholders.CS_L3) projectMembers.push({ projectId: project.id, userId: stakeholders.CS_L3, role: 'CS_L3' });
    
    // Contractor roles
    if (stakeholders.CR_L1) projectMembers.push({ projectId: project.id, userId: stakeholders.CR_L1, role: 'CR_L1' });
    if (stakeholders.CR_L2) projectMembers.push({ projectId: project.id, userId: stakeholders.CR_L2, role: 'CR_L2' });
    if (stakeholders.CR_L3) projectMembers.push({ projectId: project.id, userId: stakeholders.CR_L3, role: 'CR_L3' });

    await ProjectMember.bulkCreate(projectMembers);

    // Create workflow config
    await WorkflowConfig.create({
      projectId: project.id,
      requireL2CharterApproval: !!stakeholders.CS_L2,
      requireL3CharterApproval: !!stakeholders.CS_L3,
      requireBHApproval: !!stakeholders.CS_L3,
      requireL1ConsultantApproval: true,
      requireL2TDSApproval: !!stakeholders.CS_L2,
      requireL3TDSApproval: !!stakeholders.CS_L3,
      bypassL3AfterL2: bypassL3AfterL2 || false,
      l1ApproverId: stakeholders.CS_L1,
      l2ApproverId: stakeholders.CS_L2 || null,
      l3ApproverId: stakeholders.CS_L3 || null,
      bhApproverId: stakeholders.CS_L3 || null
    });

    // TDS011: Notify client when users are added to project
    if (stakeholders.CL_L1) {
      try {
        const clientUser = await User.findByPk(stakeholders.CL_L1);
        if (clientUser) {
          const allUserIds = Object.values(stakeholders).filter(id => id);
          const allUsers = await User.findAll({ where: { id: allUserIds } });
          
          for (const member of allUsers) {
            await emailService.notifyClientOnUserAddition({
              clientEmail: clientUser.email,
              clientName: clientUser.name,
              userName: member.name,
              projectName: project.name,
              projectCode: project.projectCode
            });
            
            // Create in-app notification
            await createNotification({
              userId: stakeholders.CL_L1,
              message: `${member.name} has been added to project ${project.name}`,
              type: 'user_added',
              projectId: project.id,
              entityType: 'project_member',
              entityId: member.id
            });
          }
        }
      } catch (emailError) {
        console.error('Email notification error:', emailError);
        // Don't fail project creation if email fails
      }
    }

    res.status(201).json({
      message: 'Project created successfully with team members',
      project
    });
  } catch (error) {
    console.error('❌❌❌ CREATE PROJECT ERROR ❌❌❌');
    console.error('Error Name:', error.name);
    console.error('Error Message:', error.message);
    console.error('Error Code:', error.code || 'N/A');
    console.error('SQL:', error.sql || 'N/A');
    console.error('Full Stack:', error.stack);
    res.status(500).json({ 
      error: 'Failed to create project', 
      details: error.message,
      code: error.code,
      sql: error.sql 
    });
  }
});

// Update project (Super Admin only)
router.patch('/:projectId', requireSuperAdmin, auditMiddleware('update_project', 'project'), async (req, res) => {
  try {
    const { projectId } = req.params;
    const {
      name,
      description,
      contractorId,
      clientId,
      status,
      startDate,
      endDate
    } = req.body;

    const project = await Project.findByPk(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Update fields
    if (name) project.name = name;
    if (description !== undefined) project.description = description;
    if (contractorId !== undefined) project.contractorId = contractorId;
    if (clientId !== undefined) project.clientId = clientId;
    if (status) project.status = status;
    if (startDate !== undefined) project.startDate = startDate;
    if (endDate !== undefined) project.endDate = endDate;

    await project.save();

    res.json({
      message: 'Project updated successfully',
      project
    });
  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({ error: 'Failed to update project' });
  }
});

// Add member to project (Super Admin only)
router.post('/:projectId/members', requireSuperAdmin, auditMiddleware('add_project_member', 'project_member'), [
  body('userId').isUUID(),
  body('role').isIn(['PM', 'SME', 'BH', 'L1_APPROVER', 'L2_APPROVER', 'L3_APPROVER', 'CONTRACTOR', 'CL_L1', 'CL_L2', 'CL_L3', 'CS_L1', 'CS_L2', 'CS_L3', 'CR_L1', 'CR_L2', 'CR_L3'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { projectId } = req.params;
    const { userId, role } = req.body;

    // Check project exists
    const project = await Project.findByPk(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Check user exists
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if member already exists with this role
    const existingMember = await ProjectMember.findOne({
      where: {
        projectId,
        userId,
        role
      }
    });

    if (existingMember) {
      if (existingMember.isActive) {
        return res.status(400).json({ error: 'User already has this role in the project' });
      } else {
        // Reactivate if was deactivated
        existingMember.isActive = true;
        await existingMember.save();
        return res.json({
          message: 'Project member reactivated',
          member: existingMember
        });
      }
    }

    // Add member
    const member = await ProjectMember.create({
      projectId,
      userId,
      role,
      isActive: true
    });

    res.status(201).json({
      message: 'Member added to project successfully',
      member
    });
  } catch (error) {
    console.error('Add member error:', error);
    res.status(500).json({ error: 'Failed to add member to project' });
  }
});

// Update member role (Super Admin only)
router.patch('/:projectId/members/:memberId', requireSuperAdmin, auditMiddleware('update_project_member', 'project_member'), [
  body('role').optional().isIn(['PM', 'SME', 'BH', 'L1_APPROVER', 'L2_APPROVER', 'L3_APPROVER', 'CONTRACTOR', 'CL_L1', 'CL_L2', 'CL_L3', 'CS_L1', 'CS_L2', 'CS_L3', 'CR_L1', 'CR_L2', 'CR_L3']),
  body('isActive').optional().isBoolean()
], async (req, res) => {
  try {
    const { projectId, memberId } = req.params;
    const { role, isActive } = req.body;

    const member = await ProjectMember.findByPk(memberId);
    if (!member) {
      return res.status(404).json({ error: 'Member not found' });
    }

    if (role) member.role = role;
    if (typeof isActive !== 'undefined') member.isActive = isActive;

    await member.save();

    res.json({
      message: 'Member updated successfully',
      member
    });
  } catch (error) {
    console.error('Update member error:', error);
    res.status(500).json({ error: 'Failed to update member' });
  }
});

// Remove member from project (Super Admin only)
router.delete('/:projectId/members/:memberId', requireSuperAdmin, auditMiddleware('remove_project_member', 'project_member'), async (req, res) => {
  try {
    const { memberId } = req.params;

    const member = await ProjectMember.findByPk(memberId);
    if (!member) {
      return res.status(404).json({ error: 'Member not found' });
    }

    // Soft delete by deactivating
    member.isActive = false;
    await member.save();

    res.json({ message: 'Member removed from project successfully' });
  } catch (error) {
    console.error('Remove member error:', error);
    res.status(500).json({ error: 'Failed to remove member' });
  }
});

// Update workflow config (Super Admin only)
router.patch('/:projectId/workflow-config', requireSuperAdmin, auditMiddleware('update_workflow_config', 'workflow_config'), async (req, res) => {
  try {
    const { projectId } = req.params;
    const {
      requireL2CharterApproval,
      requireL3CharterApproval,
      requireBHApproval,
      requireL1ConsultantApproval,
      requireL2TDSApproval,
      requireL3TDSApproval,
      bypassL3AfterL2,
      l1ApproverId,
      l2ApproverId,
      l3ApproverId,
      bhApproverId
    } = req.body;

    let config = await WorkflowConfig.findOne({ where: { projectId } });
    
    if (!config) {
      config = await WorkflowConfig.create({ projectId });
    }

    // Update fields
    if (typeof requireL2CharterApproval !== 'undefined') config.requireL2CharterApproval = requireL2CharterApproval;
    if (typeof requireL3CharterApproval !== 'undefined') config.requireL3CharterApproval = requireL3CharterApproval;
    if (typeof requireBHApproval !== 'undefined') config.requireBHApproval = requireBHApproval;
    if (typeof requireL1ConsultantApproval !== 'undefined') config.requireL1ConsultantApproval = requireL1ConsultantApproval;
    if (typeof requireL2TDSApproval !== 'undefined') config.requireL2TDSApproval = requireL2TDSApproval;
    if (typeof requireL3TDSApproval !== 'undefined') config.requireL3TDSApproval = requireL3TDSApproval;
    if (typeof bypassL3AfterL2 !== 'undefined') config.bypassL3AfterL2 = bypassL3AfterL2;
    if (l1ApproverId !== undefined) config.l1ApproverId = l1ApproverId;
    if (l2ApproverId !== undefined) config.l2ApproverId = l2ApproverId;
    if (l3ApproverId !== undefined) config.l3ApproverId = l3ApproverId;
    if (bhApproverId !== undefined) config.bhApproverId = bhApproverId;

    await config.save();

    res.json({
      message: 'Workflow configuration updated successfully',
      config
    });
  } catch (error) {
    console.error('Update workflow config error:', error);
    res.status(500).json({ error: 'Failed to update workflow configuration' });
  }
});

// Super Admin: Approve/Activate Project
router.post('/:projectId/activate', requireSuperAdmin, auditMiddleware('activate_project', 'project'), async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findByPk(projectId, {
      include: [
        {
          model: User,
          as: 'client',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    if (project.activationStatus === 'approved') {
      return res.status(400).json({ error: 'Project is already activated' });
    }

    // Activate project
    project.status = 'active';
    project.activationStatus = 'approved';
    project.activatedBy = req.userId;
    project.activatedAt = new Date();
    await project.save();

    // Send email notification to client
    if (project.client?.email) {
      try {
        const activator = await User.findByPk(req.userId);
        await emailService.notifyProjectActivation({
          clientEmail: project.client.email,
          clientName: project.client.name,
          projectName: project.name,
          projectCode: project.projectCode,
          activatedBy: activator?.name || 'Super Admin'
        });
      } catch (emailError) {
        console.error('Email notification error:', emailError);
      }
    }

    res.json({
      message: 'Project activated successfully',
      project
    });
  } catch (error) {
    console.error('Activate project error:', error);
    res.status(500).json({ error: 'Failed to activate project' });
  }
});

// Super Admin: Reject Project
router.post('/:projectId/reject', requireSuperAdmin, auditMiddleware('reject_project', 'project'), [
  body('rejectionReason').notEmpty().withMessage('Rejection reason is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { projectId } = req.params;
    const { rejectionReason } = req.body;

    const project = await Project.findByPk(projectId, {
      include: [
        {
          model: User,
          as: 'client',
          attributes: ['id', 'name', 'email']
        },
        {
          model: User,
          as: 'createdBy',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    if (project.activationStatus === 'approved') {
      return res.status(400).json({ error: 'Cannot reject an already activated project' });
    }

    // Reject project
    project.status = 'rejected';
    project.activationStatus = 'rejected';
    project.rejectionReason = rejectionReason;
    project.activatedBy = req.userId;
    project.activatedAt = new Date();
    await project.save();

    // Send email notification to client and creator
    if (project.client?.email || project.createdBy?.email) {
      try {
        await emailService.notifyProjectRejection({
          clientEmail: project.client?.email || project.createdBy?.email,
          clientName: project.client?.name || project.createdBy?.name,
          projectName: project.name,
          projectCode: project.projectCode,
          rejectionReason,
          creatorEmail: project.createdBy?.email
        });
      } catch (emailError) {
        console.error('Email notification error:', emailError);
      }
    }

    res.json({
      message: 'Project rejected',
      project
    });
  } catch (error) {
    console.error('Reject project error:', error);
    res.status(500).json({ error: 'Failed to reject project' });
  }
});

// Get projects pending activation (Super Admin only)
router.get('/pending/activation', requireSuperAdmin, async (req, res) => {
  try {
    const projects = await Project.findAll({
      where: {
        activationStatus: 'pending'
      },
      include: [
        {
          model: User,
          as: 'createdBy',
          attributes: ['id', 'name', 'email']
        },
        {
          model: User,
          as: 'client',
          attributes: ['id', 'name', 'email']
        },
        {
          model: User,
          as: 'contractor',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(projects);
  } catch (error) {
    console.error('Get pending projects error:', error);
    res.status(500).json({ error: 'Failed to fetch pending projects' });
  }
});

export default router;
