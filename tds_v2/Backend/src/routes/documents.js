import express from 'express';
import multer from 'multer';
import { TDSDocument, TDSRequest, ProjectMember, User, WorkflowState } from '../models/index.js';
import { authenticate, requireProjectAccess } from '../middleware/auth.js';
import { auditMiddleware } from '../middleware/auditLog.js';
import { uploadFileToBlob, deleteFileFromBlob } from '../utils/azureStorage.js';
import sequelize from '../database/config.js';

const router = express.Router();

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow common document types
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'image/jpeg',
      'image/png',
      'image/jpg'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, Word, Excel, and images are allowed.'));
    }
  }
});

router.use(authenticate);

// Get all documents for a TDS request
router.get('/:projectId/tds/:tdsId/documents', requireProjectAccess([]), async (req, res) => {
  try {
    const { tdsId } = req.params;

    const documents = await TDSDocument.findAll({
      where: {
        tdsRequestId: tdsId
      },
      include: [
        {
          model: User,
          as: 'uploader',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(documents);
  } catch (error) {
    console.error('Get documents error:', error);
    res.status(500).json({ error: 'Failed to fetch documents' });
  }
});

// Upload documents (Contractor only, after signing)
router.post('/:projectId/tds/:tdsId/documents', requireProjectAccess(['CONTRACTOR']), upload.array('files', 10), auditMiddleware('upload_documents', 'tds_document'), async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { projectId, tdsId } = req.params;
    const files = req.files;

    if (!files || files.length === 0) {
      await transaction.rollback();
      return res.status(400).json({ error: 'No files uploaded' });
    }

    // Check TDS request
    const tdsRequest = await TDSRequest.findByPk(tdsId);
    if (!tdsRequest || tdsRequest.projectId !== projectId) {
      await transaction.rollback();
      return res.status(404).json({ error: 'TDS request not found' });
    }

    if (!['contractor_signed', 'documents_uploaded'].includes(tdsRequest.currentStatus)) {
      await transaction.rollback();
      return res.status(400).json({ error: 'TDS request must be signed before uploading documents' });
    }

    // Upload files to Azure Blob
    const uploadedDocuments = [];
    
    for (const file of files) {
      try {
        // Upload to Azure
        const azureResult = await uploadFileToBlob(file, `tds-documents/${projectId}/${tdsId}`);

        // Create document record
        const document = await TDSDocument.create({
          tdsRequestId: tdsId,
          fileName: azureResult.fileName,
          originalFileName: file.originalname,
          fileUrl: azureResult.fileUrl,
          fileType: azureResult.fileType,
          fileSize: azureResult.fileSize,
          version: 1,
          uploadedBy: req.userId,
          status: 'active'
        }, { transaction });

        uploadedDocuments.push(document);
      } catch (uploadError) {
        console.error('File upload error:', uploadError);
        // Continue with other files
      }
    }

    if (uploadedDocuments.length === 0) {
      await transaction.rollback();
      return res.status(500).json({ error: 'Failed to upload any files' });
    }

    // Update TDS request status
    if (tdsRequest.currentStatus === 'contractor_signed') {
      // Forward to SME for validation
      const smeMember = await ProjectMember.findOne({
        where: { projectId, role: 'SME', isActive: true }
      });

      tdsRequest.currentStatus = 'pending_sme_validation';
      tdsRequest.currentAssignedTo = smeMember ? smeMember.userId : null;
      await tdsRequest.save({ transaction });

      await WorkflowState.create({
        entityType: 'tds_request',
        entityId: tdsRequest.id,
        fromStatus: 'contractor_signed',
        toStatus: 'pending_sme_validation',
        fromRole: 'CONTRACTOR',
        toRole: 'SME',
        action: 'upload',
        actorId: req.userId,
        actorRole: 'CONTRACTOR',
        metadata: { fileCount: uploadedDocuments.length }
      }, { transaction });
    }

    await transaction.commit();

    res.status(201).json({
      message: `${uploadedDocuments.length} document(s) uploaded successfully`,
      documents: uploadedDocuments
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Upload documents error:', error);
    res.status(500).json({ error: error.message || 'Failed to upload documents' });
  }
});

// Re-upload document (new version)
router.post('/:projectId/tds/:tdsId/documents/:documentId/reupload', requireProjectAccess(['CONTRACTOR']), upload.single('file'), auditMiddleware('reupload_document', 'tds_document'), async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { documentId } = req.params;
    const file = req.file;

    if (!file) {
      await transaction.rollback();
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Get original document
    const originalDocument = await TDSDocument.findByPk(documentId);
    if (!originalDocument) {
      await transaction.rollback();
      return res.status(404).json({ error: 'Document not found' });
    }

    // Upload new version to Azure
    const azureResult = await uploadFileToBlob(file, `tds-documents/${req.params.projectId}/${req.params.tdsId}`);

    // Create new document version
    const newDocument = await TDSDocument.create({
      tdsRequestId: originalDocument.tdsRequestId,
      fileName: azureResult.fileName,
      originalFileName: file.originalname,
      fileUrl: azureResult.fileUrl,
      fileType: azureResult.fileType,
      fileSize: azureResult.fileSize,
      version: originalDocument.version + 1,
      uploadedBy: req.userId,
      status: 'active'
    }, { transaction });

    // Mark old document as superseded
    originalDocument.status = 'superseded';
    originalDocument.supersededBy = newDocument.id;
    await originalDocument.save({ transaction });

    await transaction.commit();

    res.status(201).json({
      message: 'Document re-uploaded successfully',
      document: newDocument
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Re-upload document error:', error);
    res.status(500).json({ error: 'Failed to re-upload document' });
  }
});

// SME validates contractor documents
router.post('/:projectId/tds/:tdsId/documents/sme-validate', requireProjectAccess(['SME']), auditMiddleware('sme_validate_documents', 'tds_document'), async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { projectId, tdsId } = req.params;
    const { approved, comment } = req.body;

    const tdsRequest = await TDSRequest.findByPk(tdsId);
    if (!tdsRequest || tdsRequest.projectId !== projectId) {
      await transaction.rollback();
      return res.status(404).json({ error: 'TDS request not found' });
    }

    if (tdsRequest.currentStatus !== 'pending_sme_validation') {
      await transaction.rollback();
      return res.status(400).json({ error: 'TDS request is not pending SME document validation' });
    }

    if (tdsRequest.currentAssignedTo !== req.userId) {
      await transaction.rollback();
      return res.status(403).json({ error: 'You are not authorized to validate these documents' });
    }

    if (approved) {
      // Forward to PM for approval
      const pmMember = await ProjectMember.findOne({
        where: { projectId, role: 'PM', isActive: true }
      });

      tdsRequest.currentStatus = 'pending_pm_approval';
      tdsRequest.currentAssignedTo = pmMember ? pmMember.userId : null;
      await tdsRequest.save({ transaction });

      await WorkflowState.create({
        entityType: 'tds_request',
        entityId: tdsRequest.id,
        fromStatus: 'pending_sme_validation',
        toStatus: 'pending_pm_approval',
        fromRole: 'SME',
        toRole: 'PM',
        action: 'approve',
        comment,
        actorId: req.userId,
        actorRole: 'SME'
      }, { transaction });
    } else {
      // Reject back to contractor
      if (!comment) {
        await transaction.rollback();
        return res.status(400).json({ error: 'Comment is required for rejection' });
      }

      const contractorMember = await ProjectMember.findOne({
        where: { projectId, role: 'CONTRACTOR', isActive: true }
      });

      tdsRequest.currentStatus = 'documents_uploaded'; // Allows re-upload
      tdsRequest.currentAssignedTo = contractorMember ? contractorMember.userId : null;
      await tdsRequest.save({ transaction });

      await WorkflowState.create({
        entityType: 'tds_request',
        entityId: tdsRequest.id,
        fromStatus: 'pending_sme_validation',
        toStatus: 'documents_uploaded',
        fromRole: 'SME',
        toRole: 'CONTRACTOR',
        action: 'reject',
        comment,
        actorId: req.userId,
        actorRole: 'SME'
      }, { transaction });
    }

    await transaction.commit();

    res.json({
      message: approved ? 'Documents validated and forwarded to PM' : 'Documents rejected',
      tdsRequest
    });
  } catch (error) {
    await transaction.rollback();
    console.error('SME validate documents error:', error);
    res.status(500).json({ error: 'Failed to validate documents' });
  }
});

// PM final approval
router.post('/:projectId/tds/:tdsId/documents/pm-approve', requireProjectAccess(['PM']), auditMiddleware('pm_approve_documents', 'tds_document'), async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { projectId, tdsId } = req.params;

    const tdsRequest = await TDSRequest.findByPk(tdsId);
    if (!tdsRequest || tdsRequest.projectId !== projectId) {
      await transaction.rollback();
      return res.status(404).json({ error: 'TDS request not found' });
    }

    if (tdsRequest.currentStatus !== 'pending_pm_approval') {
      await transaction.rollback();
      return res.status(400).json({ error: 'TDS request is not pending PM approval' });
    }

    // Complete the TDS process
    tdsRequest.currentStatus = 'completed';
    tdsRequest.completedAt = new Date();
    tdsRequest.currentAssignedTo = null;
    await tdsRequest.save({ transaction });

    await WorkflowState.create({
      entityType: 'tds_request',
      entityId: tdsRequest.id,
      fromStatus: 'pending_pm_approval',
      toStatus: 'completed',
      fromRole: 'PM',
      toRole: null,
      action: 'complete',
      actorId: req.userId,
      actorRole: 'PM'
    }, { transaction });

    await transaction.commit();

    res.json({
      message: 'TDS request completed successfully',
      tdsRequest
    });
  } catch (error) {
    await transaction.rollback();
    console.error('PM approve documents error:', error);
    res.status(500).json({ error: 'Failed to approve documents' });
  }
});

// Get document version history
router.get('/:projectId/tds/:tdsId/documents/:documentId/history', requireProjectAccess([]), async (req, res) => {
  try {
    const { documentId } = req.params;

    const document = await TDSDocument.findByPk(documentId);
    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Get all versions of this document
    const versions = await TDSDocument.findAll({
      where: {
        tdsRequestId: document.tdsRequestId,
        originalFileName: document.originalFileName
      },
      include: [
        {
          model: User,
          as: 'uploader',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [['version', 'DESC']]
    });

    res.json(versions);
  } catch (error) {
    console.error('Get document history error:', error);
    res.status(500).json({ error: 'Failed to fetch document history' });
  }
});

export default router;