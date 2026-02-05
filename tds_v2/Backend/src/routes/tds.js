import express from 'express';
import multer from 'multer';
import xlsx from 'xlsx';
import { body, validationResult } from 'express-validator';
import { TDSRequest, Project, WorkflowConfig, ProjectMember, User, WorkflowState, TDSDocument } from '../models/index.js';
import { authenticate, requireProjectAccess } from '../middleware/auth.js';
import { auditMiddleware } from '../middleware/auditLog.js';
import tdsAzureBlobService from '../services/tdsAzureBlobService.js';
import emailService from '../services/emailService.js';
import { createNotification } from './notifications.js';
import sequelize from '../database/config.js';

const router = express.Router();

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB max
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg',
      'image/jpg',
      'image/png'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, Excel, Word, PowerPoint, and image files are allowed'), false);
    }
  }
});

router.use(authenticate);

// Get all TDS requests for a project
router.get('/:projectId/tds', requireProjectAccess([]), async (req, res) => {
  try {
    const { projectId } = req.params;

    const tdsRequests = await TDSRequest.findAll({
      where: { projectId },
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'name', 'email']
        },
        {
          model: User,
          as: 'assignedTo',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(tdsRequests);
  } catch (error) {
    console.error('Get TDS requests error:', error);
    res.status(500).json({ error: 'Failed to fetch TDS requests' });
  }
});

// Get single TDS request with documents and workflow
router.get('/:projectId/tds/:tdsId', requireProjectAccess([]), async (req, res) => {
  try {
    const { tdsId } = req.params;

    const tdsRequest = await TDSRequest.findByPk(tdsId, {
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'name', 'email']
        },
        {
          model: User,
          as: 'assignedTo',
          attributes: ['id', 'name', 'email']
        },
        {
          model: TDSDocument,
          as: 'documents',
          where: { status: 'active' },
          required: false,
          include: [
            {
              model: User,
              as: 'uploader',
              attributes: ['id', 'name', 'email']
            }
          ]
        }
      ]
    });

    if (!tdsRequest) {
      return res.status(404).json({ error: 'TDS request not found' });
    }

    // Get workflow history
    const workflowHistory = await WorkflowState.findAll({
      where: {
        entityType: 'tds_request',
        entityId: tdsRequest.id
      },
      include: [
        {
          model: User,
          as: 'actor',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [['createdAt', 'ASC']]
    });

    res.json({
      tdsRequest,
      workflowHistory
    });
  } catch (error) {
    console.error('Get TDS request error:', error);
    res.status(500).json({ error: 'Failed to fetch TDS request' });
  }
});

// Download TDS requirements file
router.get('/:projectId/tds/:tdsId/requirements-document', requireProjectAccess([]), async (req, res) => {
  try {
    const { projectId, tdsId } = req.params;

    const tdsRequest = await TDSRequest.findOne({
      where: { id: tdsId, projectId }
    });

    if (!tdsRequest) {
      return res.status(404).json({ error: 'TDS request not found' });
    }

    if (!tdsRequest.requirementsFilePath) {
      return res.status(404).json({ error: 'No requirements file uploaded for this TDS request' });
    }

    // Check if Azure Blob is configured
    if (!tdsAzureBlobService.isReady()) {
      return res.status(503).json({ 
        error: 'File storage not configured. Please contact administrator.' 
      });
    }

    // Get file stream from Azure Blob
    const fileStream = await tdsAzureBlobService.downloadFile(tdsRequest.requirementsFilePath);

    // Set response headers
    res.setHeader('Content-Type', tdsRequest.requirementsFileType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${tdsRequest.requirementsFileName}"`);

    // Pipe file stream to response
    fileStream.pipe(res);
  } catch (error) {
    console.error('Download requirements file error:', error);
    res.status(500).json({ error: 'Failed to download requirements file' });
  }
});


// Create TDS request (PM only, after charter is final approved)
router.post(
  '/:projectId/tds',
  requireProjectAccess(['CS_L1']),
  upload.single('requirementsFile'),
  auditMiddleware('create_tds', 'tds_request'),
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('description').optional()
  ],
  async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      await transaction.rollback();
      return res.status(400).json({ errors: errors.array() });
    }

    const { projectId } = req.params;
    const { title, description } = req.body;
    const file = req.file;

    // NOTE: Charter check removed - using new URCAP workflow
    // Project must be in TDS_PREPARATION or later status to create TDS requests
    // This is now handled by the workflow status in the Project model

    // Generate request number
    const count = await TDSRequest.count({ where: { projectId } });
    const project = await Project.findByPk(projectId);
    const requestNumber = `${project.projectCode}-TDS-${String(count + 1).padStart(4, '0')}`;

    // Find SME for assignment
    const smeMember = await ProjectMember.findOne({
      where: {
        projectId,
        role: 'CS_L2',
        isActive: true
      }
    });

    // Create TDS request data
    const tdsRequestData = {
      projectId,
      requestNumber,
      title,
      description,
      version: 1,
      currentStatus: 'pending_pm',
      currentAssignedTo: smeMember ? smeMember.userId : null,
      createdBy: req.userId
    };

    // Handle requirements file upload if provided
    if (file) {
      // Check if Azure Blob is configured
      if (!tdsAzureBlobService.isReady()) {
        await transaction.rollback();
        return res.status(503).json({ 
          error: 'File storage not configured. Please contact administrator.' 
        });
      }

      try {
        // Create temporary TDS to get ID for upload path
        const tempTds = await TDSRequest.create(tdsRequestData, { transaction });

        // Upload file to Azure Blob Storage
        const uploadResult = await tdsAzureBlobService.uploadTDSRequirementsFile(
          file,
          projectId,
          tempTds.id
        );

        // Update with file information
        tempTds.requirementsFileName = uploadResult.fileName;
        tempTds.requirementsFileUrl = uploadResult.blobUrl;
        tempTds.requirementsFileType = uploadResult.fileType;
        tempTds.requirementsFileSize = uploadResult.fileSize;
        tempTds.requirementsFilePath = uploadResult.filePath;
        await tempTds.save({ transaction });

        var tdsRequest = tempTds;
      } catch (uploadError) {
        await transaction.rollback();
        console.error('Requirements file upload error:', uploadError);
        return res.status(500).json({ 
          error: `Failed to upload requirements file: ${uploadError.message}` 
        });
      }
    } else {
      // Create TDS request without file
      var tdsRequest = await TDSRequest.create(tdsRequestData, { transaction });
    }

    // Log workflow state
    await WorkflowState.create({
      entityType: 'tds_request',
      entityId: tdsRequest.id,
      fromStatus: null,
      toStatus: 'pending_pm',
      fromRole: 'CS_L1',
      toRole: 'CS_L2',
      action: 'submit',
      actorId: req.userId,
      actorRole: 'CS_L1'
    }, { transaction });

    // Update project pending status
    await Project.update(
      { 
        pendingWithUserId: tdsRequest.currentAssignedTo,
        pendingWithRole: 'CS_L2',
        pendingSince: new Date()
      },
      { where: { id: projectId }, transaction }
    );

    await transaction.commit();

    res.status(201).json({
      message: 'TDS request created successfully',
      tdsRequest
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Create TDS request error:', error);
    res.status(500).json({ error: 'Failed to create TDS request' });
  }
});

// SME validates and forwards to PM
router.post('/:projectId/tds/:tdsId/sme-validate', requireProjectAccess(['SME']), auditMiddleware('sme_validate_tds', 'tds_request'), [
  body('approved').isBoolean(),
  body('comment').optional()
], async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { projectId, tdsId } = req.params;
    const { approved, comment } = req.body;

    const tdsRequest = await TDSRequest.findByPk(tdsId);
    if (!tdsRequest || tdsRequest.projectId !== projectId) {
      await transaction.rollback();
      return res.status(404).json({ error: 'TDS request not found' });
    }

    if (tdsRequest.currentStatus !== 'pending_pm') {
      await transaction.rollback();
      return res.status(400).json({ error: 'TDS request is not pending SME validation' });
    }

    if (tdsRequest.currentAssignedTo !== req.userId) {
      await transaction.rollback();
      return res.status(403).json({ error: 'You are not authorized to validate this TDS request' });
    }

    if (approved) {
      // Forward to PM
      const pmMember = await ProjectMember.findOne({
        where: { projectId, role: 'PM', isActive: true }
      });

      tdsRequest.currentStatus = 'pending_pm';
      tdsRequest.currentAssignedTo = pmMember ? pmMember.userId : null;
      await tdsRequest.save({ transaction });

      await WorkflowState.create({
        entityType: 'tds_request',
        entityId: tdsRequest.id,
        fromStatus: 'pending_sme',
        toStatus: 'pending_pm',
        fromRole: 'SME',
        toRole: 'PM',
        action: 'approve',
        comment,
        actorId: req.userId,
        actorRole: 'SME'
      }, { transaction });
    } else {
      // Reject back to PM
      if (!comment) {
        await transaction.rollback();
        return res.status(400).json({ error: 'Comment is required for rejection' });
      }

      const pmMember = await ProjectMember.findOne({
        where: { projectId, role: 'PM', isActive: true }
      });

      tdsRequest.currentStatus = 'rejected';
      tdsRequest.currentAssignedTo = pmMember ? pmMember.userId : null;
      await tdsRequest.save({ transaction });

      await WorkflowState.create({
        entityType: 'tds_request',
        entityId: tdsRequest.id,
        fromStatus: 'pending_sme',
        toStatus: 'rejected',
        fromRole: 'SME',
        toRole: 'PM',
        action: 'reject',
        comment,
        actorId: req.userId,
        actorRole: 'SME'
      }, { transaction });
    }

    await transaction.commit();

    // Send email notifications (async, don't block response)
    (async () => {
      try {
        const project = await Project.findByPk(projectId, {
          include: [{ model: User, as: 'createdBy' }, { model: User, as: 'client' }]
        });
        const actor = await User.findByPk(req.userId);
        
        if (approved) {
          // Notify PM of new assignment
          if (tdsRequest.currentAssignedTo) {
            const pmUser = await User.findByPk(tdsRequest.currentAssignedTo);
            if (pmUser) {
              await emailService.notifyAssignment({
                recipientEmail: pmUser.email,
                recipientName: pmUser.name,
                itemType: 'TDS Request',
                itemTitle: tdsRequest.title,
                action: 'Review and Approval',
                projectName: project.name
              });
              
              // Create in-app notification
              await createNotification({
                userId: pmUser.id,
                title: 'TDS Assignment',
                message: `New TDS request assigned: ${tdsRequest.title}`,
                type: 'assignment',
                projectId: project.id,
                entityType: 'tds_request',
                entityId: tdsRequest.id
              });
            }
          }
        } else {
          // Notify creator of rejection
          const creator = await User.findByPk(tdsRequest.createdBy);
          if (creator) {
            await emailService.notifyRejection({
              recipientEmail: creator.email,
              recipientName: creator.name,
              itemType: 'TDS Request',
              itemTitle: tdsRequest.title,
              rejectedBy: actor.name,
              rejectionReason: comment,
              projectName: project.name
            });
            
            // Create in-app notification for rejection
            await createNotification({
              userId: creator.id,
              title: 'TDS Rejected',
              message: `Your TDS request "${tdsRequest.title}" has been rejected by ${actor.name}`,
              type: 'tds_rejected',
              projectId: project.id,
              entityId: tdsRequest.id
            });
          }
        }
      } catch (emailError) {
        console.error('Email notification error:', emailError);
      }
    })();

    res.json({
      message: approved ? 'TDS request validated and forwarded to PM' : 'TDS request rejected',
      tdsRequest
    });
  } catch (error) {
    await transaction.rollback();
    console.error('SME validate error:', error);
    res.status(500).json({ error: 'Failed to validate TDS request' });
  }
});

// PM validates and forwards to BH
router.post('/:projectId/tds/:tdsId/pm-validate', requireProjectAccess(['CS_L2']), auditMiddleware('pm_validate_tds', 'tds_request'), async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { projectId, tdsId } = req.params;

    const tdsRequest = await TDSRequest.findByPk(tdsId);
    if (!tdsRequest || tdsRequest.projectId !== projectId) {
      await transaction.rollback();
      return res.status(404).json({ error: 'TDS request not found' });
    }

    if (tdsRequest.currentStatus !== 'pending_pm') {
      await transaction.rollback();
      return res.status(400).json({ error: 'TDS request is not pending PM validation' });
    }

    // Forward to BH
    const bhMember = await ProjectMember.findOne({
      where: { projectId, role: 'BH', isActive: true }
    });

    tdsRequest.currentStatus = 'pending_bh';
    tdsRequest.currentAssignedTo = bhMember ? bhMember.userId : null;
    await tdsRequest.save({ transaction });

    await WorkflowState.create({
      entityType: 'tds_request',
      entityId: tdsRequest.id,
      fromStatus: 'pending_pm',
      toStatus: 'pending_bh',
      fromRole: 'CS_L2',
      toRole: 'BH',
      action: 'approve',
      actorId: req.userId,
      actorRole: 'CS_L2'
    }, { transaction });

    await transaction.commit();

    // Send email notification to BH (async)
    (async () => {
      try {
        if (tdsRequest.currentAssignedTo) {
          const bhUser = await User.findByPk(tdsRequest.currentAssignedTo);
          const project = await Project.findByPk(projectId);
          if (bhUser && project) {
            await emailService.notifyAssignment({
              recipientEmail: bhUser.email,
              recipientName: bhUser.name,
              itemType: 'TDS Request',
              itemTitle: tdsRequest.title,
              action: 'Review and Approval',
              projectName: project.name
            });
              
              // Create in-app notification
              await createNotification({
                userId: bhUser.id,
                title: 'TDS Assignment',
                message: `New TDS request assigned: ${tdsRequest.title}`,
                type: 'assignment',
                projectId: project.id,
                entityType: 'tds_request',
                entityId: tdsRequest.id
              });
          }
        }
      } catch (emailError) {
        console.error('Email notification error:', emailError);
      }
    })();

    res.json({
      message: 'TDS request forwarded to BH',
      tdsRequest
    });
  } catch (error) {
    await transaction.rollback();
    console.error('PM validate error:', error);
    res.status(500).json({ error: 'Failed to validate TDS request' });
  }
});

// BH approves/rejects
router.post('/:projectId/tds/:tdsId/bh-action', requireProjectAccess(['BH']), auditMiddleware('bh_action_tds', 'tds_request'), [
  body('approved').isBoolean(),
  body('comment').optional()
], async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { projectId, tdsId } = req.params;
    const { approved, comment } = req.body;

    const tdsRequest = await TDSRequest.findByPk(tdsId);
    if (!tdsRequest || tdsRequest.projectId !== projectId) {
      await transaction.rollback();
      return res.status(404).json({ error: 'TDS request not found' });
    }

    if (tdsRequest.currentStatus !== 'pending_bh') {
      await transaction.rollback();
      return res.status(400).json({ error: 'TDS request is not pending BH approval' });
    }

    if (tdsRequest.currentAssignedTo !== req.userId) {
      await transaction.rollback();
      return res.status(403).json({ error: 'You are not authorized to action this TDS request' });
    }

    if (approved) {
      // Forward to L1 Consultant
      const l1Member = await ProjectMember.findOne({
        where: { projectId, role: 'L1_APPROVER', isActive: true }
      });

      tdsRequest.currentStatus = 'pending_l1_consultant';
      tdsRequest.currentAssignedTo = l1Member ? l1Member.userId : null;
      await tdsRequest.save({ transaction });

      await WorkflowState.create({
        entityType: 'tds_request',
        entityId: tdsRequest.id,
        fromStatus: 'pending_bh',
        toStatus: 'pending_l1_consultant',
        fromRole: 'BH',
        toRole: 'L1_APPROVER',
        action: 'approve',
        comment,
        actorId: req.userId,
        actorRole: 'BH'
      }, { transaction });
    } else {
      // Reject back to PM
      if (!comment) {
        await transaction.rollback();
        return res.status(400).json({ error: 'Comment is required for rejection' });
      }

      const pmMember = await ProjectMember.findOne({
        where: { projectId, role: 'PM', isActive: true }
      });

      tdsRequest.currentStatus = 'rejected';
      tdsRequest.currentAssignedTo = pmMember ? pmMember.userId : null;
      await tdsRequest.save({ transaction });

      await WorkflowState.create({
        entityType: 'tds_request',
        entityId: tdsRequest.id,
        fromStatus: 'pending_bh',
        toStatus: 'rejected',
        fromRole: 'BH',
        toRole: 'PM',
        action: 'reject',
        comment,
        actorId: req.userId,
        actorRole: 'BH'
      }, { transaction });
    }

    await transaction.commit();

    // Send email notifications (async)
    (async () => {
      try {
        const project = await Project.findByPk(projectId);
        const actor = await User.findByPk(req.userId);
        
        if (approved) {
          // Notify L1 of new assignment
          if (tdsRequest.currentAssignedTo) {
            const l1User = await User.findByPk(tdsRequest.currentAssignedTo);
            if (l1User && project) {
              await emailService.notifyAssignment({
                recipientEmail: l1User.email,
                recipientName: l1User.name,
                itemType: 'TDS Request',
                itemTitle: tdsRequest.title,
                action: 'Review and Approval',
                projectName: project.name
              });
              
              // Create in-app notification
              await createNotification({
                userId: l1User.id,
                title: 'TDS Assignment',
                message: `New TDS request assigned: ${tdsRequest.title}`,
                type: 'assignment',
                projectId: project.id,
                entityType: 'tds_request',
                entityId: tdsRequest.id
              });
            }
          }
        } else {
          // Notify creator of rejection
          const creator = await User.findByPk(tdsRequest.createdBy);
          if (creator && project && actor) {
            await emailService.notifyRejection({
              recipientEmail: creator.email,
              recipientName: creator.name,
              itemType: 'TDS Request',
              itemTitle: tdsRequest.title,
              rejectedBy: actor.name,
              rejectionReason: comment,
              projectName: project.name
            });
            
            // Create in-app notification for rejection
            await createNotification({
              userId: creator.id,
              title: 'TDS Rejected',
              message: `Your TDS request "${tdsRequest.title}" has been rejected by ${actor.name}`,
              type: 'tds_rejected',
              projectId: project.id,
              entityId: tdsRequest.id
            });
          }
        }
      } catch (emailError) {
        console.error('Email notification error:', emailError);
      }
    })();

    res.json({
      message: approved ? 'TDS request approved by BH' : 'TDS request rejected by BH',
      tdsRequest
    });
  } catch (error) {
    await transaction.rollback();
    console.error('BH action error:', error);
    res.status(500).json({ error: 'Failed to process BH action' });
  }
});

// L1 validates consultant approved TDS
router.post('/:projectId/tds/:tdsId/l1-consultant-action', requireProjectAccess(['L1_APPROVER']), auditMiddleware('l1_consultant_action_tds', 'tds_request'), [
  body('approved').isBoolean(),
  body('comment').optional()
], async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { projectId, tdsId } = req.params;
    const { approved, comment } = req.body;

    const tdsRequest = await TDSRequest.findByPk(tdsId);
    if (!tdsRequest || tdsRequest.projectId !== projectId) {
      await transaction.rollback();
      return res.status(404).json({ error: 'TDS request not found' });
    }

    if (tdsRequest.currentStatus !== 'pending_l1_consultant') {
      await transaction.rollback();
      return res.status(400).json({ error: 'TDS request is not pending L1 consultant approval' });
    }

    if (tdsRequest.currentAssignedTo !== req.userId) {
      await transaction.rollback();
      return res.status(403).json({ error: 'You are not authorized to action this TDS request' });
    }

    const config = await WorkflowConfig.findOne({ where: { projectId } });

    if (approved) {
      let nextStatus;
      let nextAssignedTo = null;
      let nextRole = null;

      // Check if L2 is required
      if (config.requireL2TDSApproval) {
        nextStatus = 'pending_l2';
        const l2Member = await ProjectMember.findOne({
          where: { projectId, role: 'L2_APPROVER', isActive: true }
        });
        nextAssignedTo = l2Member ? l2Member.userId : null;
        nextRole = 'L2_APPROVER';
      } else {
        // Skip to L1 final
        nextStatus = 'pending_l1_final';
        nextAssignedTo = req.userId; // Same L1 approver
        nextRole = 'L1_APPROVER';
      }

      tdsRequest.currentStatus = nextStatus;
      tdsRequest.currentAssignedTo = nextAssignedTo;
      await tdsRequest.save({ transaction });

      await WorkflowState.create({
        entityType: 'tds_request',
        entityId: tdsRequest.id,
        fromStatus: 'pending_l1_consultant',
        toStatus: nextStatus,
        fromRole: 'L1_APPROVER',
        toRole: nextRole,
        action: 'approve',
        comment,
        actorId: req.userId,
        actorRole: 'L1_APPROVER'
      }, { transaction });
    } else {
      // Reject back to PM
      if (!comment) {
        await transaction.rollback();
        return res.status(400).json({ error: 'Comment is required for rejection' });
      }

      const pmMember = await ProjectMember.findOne({
        where: { projectId, role: 'PM', isActive: true }
      });

      tdsRequest.currentStatus = 'rejected';
      tdsRequest.currentAssignedTo = pmMember ? pmMember.userId : null;
      await tdsRequest.save({ transaction });

      await WorkflowState.create({
        entityType: 'tds_request',
        entityId: tdsRequest.id,
        fromStatus: 'pending_l1_consultant',
        toStatus: 'rejected',
        fromRole: 'L1_APPROVER',
        toRole: 'PM',
        action: 'reject',
        comment,
        actorId: req.userId,
        actorRole: 'L1_APPROVER'
      }, { transaction });
    }

    await transaction.commit();

    // Send email notifications (async)
    (async () => {
      try {
        const project = await Project.findByPk(projectId);
        const actor = await User.findByPk(req.userId);
        
        if (approved && tdsRequest.currentAssignedTo) {
          const nextUser = await User.findByPk(tdsRequest.currentAssignedTo);
          if (nextUser && project) {
            await emailService.notifyAssignment({
              recipientEmail: nextUser.email,
              recipientName: nextUser.name,
              itemType: 'TDS Request',
              itemTitle: tdsRequest.title,
              action: 'Review and Approval',
              projectName: project.name
            });
              
              // Create in-app notification
              await createNotification({
                userId: nextUser.id,
                title: 'TDS Assignment',
                message: `New TDS request assigned: ${tdsRequest.title}`,
                type: 'assignment',
                projectId: project.id,
                entityType: 'tds_request',
                entityId: tdsRequest.id
              });
          }
        } else if (!approved) {
          const creator = await User.findByPk(tdsRequest.createdBy);
          if (creator && project && actor) {
            await emailService.notifyRejection({
              recipientEmail: creator.email,
              recipientName: creator.name,
              itemType: 'TDS Request',
              itemTitle: tdsRequest.title,
              rejectedBy: actor.name,
              rejectionReason: comment,
              projectName: project.name
            });
            
            // Create in-app notification for rejection
            await createNotification({
              userId: creator.id,
              title: 'TDS Rejected',
              message: `Your TDS request "${tdsRequest.title}" has been rejected by ${actor.name}`,
              type: 'tds_rejected',
              projectId: project.id,
              entityId: tdsRequest.id
            });
          }
        }
      } catch (emailError) {
        console.error('Email notification error:', emailError);
      }
    })();

    res.json({
      message: approved ? 'TDS request approved by L1' : 'TDS request rejected by L1',
      tdsRequest
    });
  } catch (error) {
    await transaction.rollback();
    console.error('L1 consultant action error:', error);
    res.status(500).json({ error: 'Failed to process L1 action' });
  }
});

// L2 validates TDS (if configured)
router.post('/:projectId/tds/:tdsId/l2-action', requireProjectAccess(['L2_APPROVER']), auditMiddleware('l2_action_tds', 'tds_request'), [
  body('approved').isBoolean(),
  body('comment').optional(),
  body('bypassL3').optional().isBoolean()
], async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { projectId, tdsId } = req.params;
    const { approved, comment, bypassL3 } = req.body;

    const tdsRequest = await TDSRequest.findByPk(tdsId);
    if (!tdsRequest || tdsRequest.projectId !== projectId) {
      await transaction.rollback();
      return res.status(404).json({ error: 'TDS request not found' });
    }

    if (tdsRequest.currentStatus !== 'pending_l2') {
      await transaction.rollback();
      return res.status(400).json({ error: 'TDS request is not pending L2 approval' });
    }

    if (tdsRequest.currentAssignedTo !== req.userId) {
      await transaction.rollback();
      return res.status(403).json({ error: 'You are not authorized to action this TDS request' });
    }

    if (approved) {
      // Check if L2 wants to bypass L3
      if (bypassL3 === true) {
        tdsRequest.bypassL3 = true;
        tdsRequest.bypassL3SetBy = req.userId;
        tdsRequest.bypassL3SetAt = new Date();
        console.log(`✅ L3 bypass enabled by L2 for TDS: ${tdsId}`);
      }

      // Forward to L1 final
      const l1Member = await ProjectMember.findOne({
        where: { projectId, role: 'L1_APPROVER', isActive: true }
      });

      tdsRequest.currentStatus = 'pending_l1_final';
      tdsRequest.currentAssignedTo = l1Member ? l1Member.userId : null;
      await tdsRequest.save({ transaction });

      await WorkflowState.create({
        entityType: 'tds_request',
        entityId: tdsRequest.id,
        fromStatus: 'pending_l2',
        toStatus: 'pending_l1_final',
        fromRole: 'L2_APPROVER',
        toRole: 'L1_APPROVER',
        action: 'approve',
        comment: bypassL3 ? `${comment || ''} [L3 BYPASSED]` : comment,
        actorId: req.userId,
        actorRole: 'L2_APPROVER'
      }, { transaction });
    } else {
      // Reject back to PM
      if (!comment) {
        await transaction.rollback();
        return res.status(400).json({ error: 'Comment is required for rejection' });
      }

      const pmMember = await ProjectMember.findOne({
        where: { projectId, role: 'PM', isActive: true }
      });

      tdsRequest.currentStatus = 'rejected';
      tdsRequest.currentAssignedTo = pmMember ? pmMember.userId : null;
      await tdsRequest.save({ transaction });

      await WorkflowState.create({
        entityType: 'tds_request',
        entityId: tdsRequest.id,
        fromStatus: 'pending_l2',
        toStatus: 'rejected',
        fromRole: 'L2_APPROVER',
        toRole: 'PM',
        action: 'reject',
        comment,
        actorId: req.userId,
        actorRole: 'L2_APPROVER'
      }, { transaction });
    }

    await transaction.commit();

    // Send email notifications (async)
    (async () => {
      try {
        const project = await Project.findByPk(projectId);
        const actor = await User.findByPk(req.userId);
        
        if (approved && tdsRequest.currentAssignedTo) {
          const l1User = await User.findByPk(tdsRequest.currentAssignedTo);
          if (l1User && project) {
            await emailService.notifyAssignment({
              recipientEmail: l1User.email,
              recipientName: l1User.name,
              itemType: 'TDS Request',
              itemTitle: tdsRequest.title,
              action: 'Final Approval',
              projectName: project.name
            });
              
              // Create in-app notification
              await createNotification({
                userId: l1User.id,
                title: 'TDS Assignment',
                message: `New TDS request assigned: ${tdsRequest.title}`,
                type: 'assignment',
                projectId: project.id,
                entityType: 'tds_request',
                entityId: tdsRequest.id
              });
          }
        } else if (!approved) {
          const creator = await User.findByPk(tdsRequest.createdBy);
          if (creator && project && actor) {
            await emailService.notifyRejection({
              recipientEmail: creator.email,
              recipientName: creator.name,
              itemType: 'TDS Request',
              itemTitle: tdsRequest.title,
              rejectedBy: actor.name,
              rejectionReason: comment,
              projectName: project.name
            });
            
            // Create in-app notification for rejection
            await createNotification({
              userId: creator.id,
              title: 'TDS Rejected',
              message: `Your TDS request "${tdsRequest.title}" has been rejected by ${actor.name}`,
              type: 'tds_rejected',
              projectId: project.id,
              entityId: tdsRequest.id
            });
          }
        }
      } catch (emailError) {
        console.error('Email notification error:', emailError);
      }
    })();

    res.json({
      message: approved ? 'TDS request approved by L2' : 'TDS request rejected by L2',
      tdsRequest
    });
  } catch (error) {
    await transaction.rollback();
    console.error('L2 action error:', error);
    res.status(500).json({ error: 'Failed to process L2 action' });
  }
});

// L1 final approval - sends to contractor
router.post('/:projectId/tds/:tdsId/l1-final-action', requireProjectAccess(['L1_APPROVER']), auditMiddleware('l1_final_action_tds', 'tds_request'), [
  body('approved').isBoolean(),
  body('comment').optional()
], async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { projectId, tdsId } = req.params;
    const { approved, comment } = req.body;

    const tdsRequest = await TDSRequest.findByPk(tdsId);
    if (!tdsRequest || tdsRequest.projectId !== projectId) {
      await transaction.rollback();
      return res.status(404).json({ error: 'TDS request not found' });
    }

    if (tdsRequest.currentStatus !== 'pending_l1_final') {
      await transaction.rollback();
      return res.status(400).json({ error: 'TDS request is not pending L1 final approval' });
    }

    if (tdsRequest.currentAssignedTo !== req.userId) {
      await transaction.rollback();
      return res.status(403).json({ error: 'You are not authorized to action this TDS request' });
    }

    if (approved) {
      // Approve for contractor
      const contractorMember = await ProjectMember.findOne({
        where: { projectId, role: 'CONTRACTOR', isActive: true }
      });

      tdsRequest.currentStatus = 'approved_for_contractor';
      tdsRequest.currentAssignedTo = contractorMember ? contractorMember.userId : null;
      await tdsRequest.save({ transaction });

      await WorkflowState.create({
        entityType: 'tds_request',
        entityId: tdsRequest.id,
        fromStatus: 'pending_l1_final',
        toStatus: 'approved_for_contractor',
        fromRole: 'L1_APPROVER',
        toRole: 'CONTRACTOR',
        action: 'approve',
        comment,
        actorId: req.userId,
        actorRole: 'L1_APPROVER'
      }, { transaction });
    } else {
      // Reject back to PM
      if (!comment) {
        await transaction.rollback();
        return res.status(400).json({ error: 'Comment is required for rejection' });
      }

      const pmMember = await ProjectMember.findOne({
        where: { projectId, role: 'PM', isActive: true }
      });

      tdsRequest.currentStatus = 'rejected';
      tdsRequest.currentAssignedTo = pmMember ? pmMember.userId : null;
      await tdsRequest.save({ transaction });

      await WorkflowState.create({
        entityType: 'tds_request',
        entityId: tdsRequest.id,
        fromStatus: 'pending_l1_final',
        toStatus: 'rejected',
        fromRole: 'L1_APPROVER',
        toRole: 'PM',
        action: 'reject',
        comment,
        actorId: req.userId,
        actorRole: 'L1_APPROVER'
      }, { transaction });
    }

    await transaction.commit();

    // Send email notifications (async)
    (async () => {
      try {
        const project = await Project.findByPk(projectId);
        const actor = await User.findByPk(req.userId);
        
        if (approved && tdsRequest.currentAssignedTo) {
          const contractorUser = await User.findByPk(tdsRequest.currentAssignedTo);
          if (contractorUser && project) {
            await emailService.notifyAssignment({
              recipientEmail: contractorUser.email,
              recipientName: contractorUser.name,
              itemType: 'TDS Request',
              itemTitle: tdsRequest.title,
              action: 'Sign and Execute',
              projectName: project.name
            });
              
              // Create in-app notification
              await createNotification({
                userId: contractorUser.id,
                title: 'TDS Assignment',
                message: `New TDS request assigned: ${tdsRequest.title}`,
                type: 'assignment',
                projectId: project.id,
                entityType: 'tds_request',
                entityId: tdsRequest.id
              });
          }
        } else if (!approved) {
          const creator = await User.findByPk(tdsRequest.createdBy);
          if (creator && project && actor) {
            await emailService.notifyRejection({
              recipientEmail: creator.email,
              recipientName: creator.name,
              itemType: 'TDS Request',
              itemTitle: tdsRequest.title,
              rejectedBy: actor.name,
              rejectionReason: comment,
              projectName: project.name
            });
          }
        }
      } catch (emailError) {
        console.error('Email notification error:', emailError);
      }
    })();

    res.json({
      message: approved ? 'TDS request approved for contractor' : 'TDS request rejected by L1',
      tdsRequest
    });
  } catch (error) {
    await transaction.rollback();
    console.error('L1 final action error:', error);
    res.status(500).json({ error: 'Failed to process L1 final action' });
  }
});

// Contractor signs TDS
router.post('/:projectId/tds/:tdsId/contractor-sign', requireProjectAccess(['CONTRACTOR']), auditMiddleware('contractor_sign_tds', 'tds_request'), async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { projectId, tdsId } = req.params;

    const tdsRequest = await TDSRequest.findByPk(tdsId);
    if (!tdsRequest || tdsRequest.projectId !== projectId) {
      await transaction.rollback();
      return res.status(404).json({ error: 'TDS request not found' });
    }

    if (tdsRequest.currentStatus !== 'approved_for_contractor') {
      await transaction.rollback();
      return res.status(400).json({ error: 'TDS request is not approved for contractor signature' });
    }

    tdsRequest.currentStatus = 'contractor_signed';
    tdsRequest.contractorSignedAt = new Date();
    tdsRequest.currentAssignedTo = req.userId; // Contractor now needs to upload documents
    await tdsRequest.save({ transaction });

    await WorkflowState.create({
      entityType: 'tds_request',
      entityId: tdsRequest.id,
      fromStatus: 'approved_for_contractor',
      toStatus: 'contractor_signed',
      fromRole: 'CONTRACTOR',
      toRole: 'CONTRACTOR',
      action: 'sign',
      actorId: req.userId,
      actorRole: 'CONTRACTOR'
    }, { transaction });

    await transaction.commit();

    res.json({
      message: 'TDS request signed by contractor. Now ready for document upload.',
      tdsRequest
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Contractor sign error:', error);
    res.status(500).json({ error: 'Failed to sign TDS request' });
  }
});

// PM amends and resubmits rejected TDS


// Upload documents for TDS (Contractor only, after signing)
router.post('/:projectId/tds/:tdsId/documents', requireProjectAccess(['CONTRACTOR']), upload.array('files', 10), auditMiddleware('upload_tds_documents', 'tds_request'), async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { tdsId } = req.params;
    const files = req.files;
    
    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'No files provided' });
    }
    
    const tdsRequest = await TDSRequest.findByPk(tdsId, { transaction });
    
    if (!tdsRequest) {
      await transaction.rollback();
      return res.status(404).json({ error: 'TDS request not found' });
    }
    
    // Check if TDS is in correct status for document upload
    if (tdsRequest.currentStatus !== 'contractor_signed') {
      await transaction.rollback();
      return res.status(400).json({ error: 'Documents can only be uploaded after contractor has signed' });
    }
    
    const uploadedDocs = [];
    
    for (const file of files) {
      // Upload to Azure Blob Storage
      const uploadResult = await tdsAzureBlobService.uploadTDSDocument(
        tdsRequest.projectId,
        tdsId,
        file.buffer,
        file.originalname,
        file.mimetype
      );
      
      // Create document record
      const doc = await TDSDocument.create({
        tdsId: tdsId,
        fileName: file.originalname,
        fileUrl: uploadResult.blobUrl,
        fileSize: file.size,
        uploadedBy: req.userId,
        status: 'active',
        version: 1
      }, { transaction });
      
      uploadedDocs.push(doc);
    }
    
    // Update TDS status to documents_uploaded
    tdsRequest.currentStatus = 'documents_uploaded';
    await tdsRequest.save({ transaction });
    
    // Create workflow state
    await WorkflowState.create({
      entityType: 'tds_request',
      entityId: tdsId,
      fromStatus: 'contractor_signed',
      toStatus: 'documents_uploaded',
      action: 'documents_uploaded',
      actorId: req.userId,
      actorRole: 'CONTRACTOR',
      metadata: { documentCount: uploadedDocs.length }
    }, { transaction });
    
    await transaction.commit();
    
    res.json({
      message: 'Documents uploaded successfully',
      documents: uploadedDocs,
      tdsRequest
    });
    
  } catch (error) {
    await transaction.rollback();
    console.error('Document upload error:', error);
    res.status(500).json({ error: 'Failed to upload documents' });
  }
});

// Amend TDS
router.post('/:projectId/tds/:tdsId/amend', requireProjectAccess(['CS_L2']), auditMiddleware('amend_tds', 'tds_request'), [
  body('title').optional(),
  body('description').optional()
], async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { projectId, tdsId } = req.params;
    const { title, description } = req.body;

    const tdsRequest = await TDSRequest.findByPk(tdsId);
    if (!tdsRequest || tdsRequest.projectId !== projectId) {
      await transaction.rollback();
      return res.status(404).json({ error: 'TDS request not found' });
    }

    if (tdsRequest.currentStatus !== 'rejected') {
      await transaction.rollback();
      return res.status(400).json({ error: 'Only rejected TDS requests can be amended' });
    }

    // Update TDS details
    if (title) tdsRequest.title = title;
    if (description !== undefined) tdsRequest.description = description;
    tdsRequest.version += 1;

    // Restart workflow from SME
    const smeMember = await ProjectMember.findOne({
      where: { projectId, role: 'CS_L1', isActive: true }
    });

    tdsRequest.currentStatus = 'pending_sme';
    tdsRequest.currentAssignedTo = smeMember ? smeMember.userId : null;
    await tdsRequest.save({ transaction });

    await WorkflowState.create({
      entityType: 'tds_request',
      entityId: tdsRequest.id,
      fromStatus: 'rejected',
      toStatus: 'pending_sme',
      fromRole: 'CS_L2',
      toRole: 'CS_L1',
      action: 'resubmit',
      actorId: req.userId,
      actorRole: 'CS_L2',
      metadata: { version: tdsRequest.version }
    }, { transaction });

    await transaction.commit();

    res.json({
      message: 'TDS request amended and resubmitted',
      tdsRequest
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Amend TDS error:', error);
    res.status(500).json({ error: 'Failed to amend TDS request' });
  }
});

// Bulk TDS upload for a project (PM only)
router.post('/:projectId/tds/bulk-upload', authenticate, upload.single('file'), auditMiddleware('bulk_upload_tds', 'tds_request'), async (req, res) => {
  const transaction = await sequelize.transaction();
  const { projectId } = req.params;
  
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Check if project exists and user has access
    const project = await Project.findByPk(projectId);
    if (!project) {
      await transaction.rollback();
      return res.status(404).json({ error: 'Project not found' });
    }

    // Check if user is PM or Super Admin
    const user = await User.findByPk(req.userId);
    const isPM = await ProjectMember.findOne({
      where: { userId: req.userId, projectId, role: 'PM', isActive: true }
    });

    if (!user.isSuperAdmin && !isPM) {
      await transaction.rollback();
      return res.status(403).json({ error: 'Only PMs can bulk upload TDS requests' });
    }

    // NOTE: Charter check removed - using new URCAP workflow
    // Project must be in appropriate workflow status to create TDS requests

    // Parse Excel/CSV file
    const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(worksheet);

    if (data.length === 0) {
      await transaction.rollback();
      return res.status(400).json({ error: 'File is empty or invalid format' });
    }

    const results = {
      success: [],
      failed: [],
      total: data.length
    };

    // Get SME for assignment
    const smeMember = await ProjectMember.findOne({
      where: { projectId, role: 'CS_L1', isActive: true }
    });

    // Process each row
    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      const rowNumber = i + 2;

      try {
        // Validate required fields
        if (!row.title || !row.description) {
          results.failed.push({
            row: rowNumber,
            title: row.title || 'N/A',
            error: 'Missing required fields (title or description)'
          });
          continue;
        }

        // Create TDS request
        const tdsRequest = await TDSRequest.create({
          projectId,
          title: row.title.trim(),
          description: row.description.trim(),
          priority: row.priority || 'MEDIUM',
          createdBy: req.userId,
          currentStatus: 'pending_sme',
          currentAssignedTo: smeMember ? smeMember.userId : null,
          version: 1
        }, { transaction });

        // Create initial workflow state
        await WorkflowState.create({
          entityType: 'tds_request',
          entityId: tdsRequest.id,
          fromStatus: null,
          toStatus: 'pending_sme',
          fromRole: 'CS_L2',
          toRole: 'CS_L1',
          action: 'create',
          actorId: req.userId,
          actorRole: 'CS_L2'
        }, { transaction });

        results.success.push({
          row: rowNumber,
          title: tdsRequest.title,
          id: tdsRequest.id
        });

        // Send notification email (async, don't block)
        if (smeMember) {
          (async () => {
            try {
              const smeUser = await User.findByPk(smeMember.userId);
              if (smeUser) {
                await emailService.notifyAssignment({
                  recipientEmail: smeUser.email,
                  recipientName: smeUser.name,
                  itemType: 'TDS Request',
                  itemTitle: tdsRequest.title,
                  action: 'Validation',
                  projectName: project.name
                });
              
              // Create in-app notification
              await createNotification({
                userId: smeUser.id,
                title: 'TDS Assignment',
                message: `New TDS request assigned: ${tdsRequest.title}`,
                type: 'assignment',
                projectId: project.id,
                entityType: 'tds_request',
                entityId: tdsRequest.id
              });
              }
            } catch (emailError) {
              console.error('Email notification error:', emailError);
            }
          })();
        }
      } catch (rowError) {
        results.failed.push({
          row: rowNumber,
          title: row.title || 'N/A',
          error: rowError.message || 'Unknown error'
        });
      }
    }

    await transaction.commit();

    res.json({
      message: `Bulk upload complete. ${results.success.length} TDS created, ${results.failed.length} failed.`,
      results
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Bulk TDS upload error:', error);
    res.status(500).json({ error: 'Failed to process bulk upload', details: error.message });
  }
});

// Download bulk TDS upload template
router.get('/:projectId/tds/bulk-upload-template', authenticate, (req, res) => {
  try {
    // Create sample template
    const templateData = [
      {
        title: 'Sample TDS Title 1',
        description: 'Detailed description of the technical specification',
        priority: 'HIGH'
      },
      {
        title: 'Sample TDS Title 2',
        description: 'Another technical specification description',
        priority: 'MEDIUM'
      }
    ];

    const worksheet = xlsx.utils.json_to_sheet(templateData);
    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, 'TDS Requests');

    // Set column widths
    worksheet['!cols'] = [
      { wch: 40 }, // title
      { wch: 60 }, // description
      { wch: 15 }  // priority
    ];

    const buffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=tds_bulk_upload_template.xlsx');
    res.send(buffer);
  } catch (error) {
    console.error('Template download error:', error);
    res.status(500).json({ error: 'Failed to generate template' });
  }
});

export default router;