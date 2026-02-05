import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { DocumentsRepository } from './document.repository';
import { DocumentFile } from './document.schema';
import { LogsService } from 'src/activity/log.service';
import { Types } from 'mongoose';
import { LogAction } from 'src/activity/log.schema';

@Injectable()
export class DocumentsService {
  constructor(
    private readonly documentsRepository: DocumentsRepository,
    private readonly logsService: LogsService,
  ) {}

  async getAllDocs(req: any) {
    const { user, pagination } = req;
    let where: any = { $or: [] };

    // Apply search filter if provided
    if (pagination.search) {
      where.$or.push({ name: { $regex: pagination.search, $options: 'i' } });
    }

    // If user is ADMIN, return all documents without additional filtering
    if (user.role === 'ADMIN') {
      return this.documentsRepository.findWithPagination(pagination, where);
    }
    const accessConditions = [
      { accessLevel: { $in: ['VIEW', 'DOWNLOAD'] } },
      {
        accessLevel: 'CUSTOM',
        permissions: { $elemMatch: { user: user.id } },
      },
    ];

    if (where.$or.length > 0) {
      where.$and = [{ $or: where.$or }, { $or: accessConditions }];
      delete where.$or;
    } else {
      where.$or = accessConditions;
    }

    return this.documentsRepository.findWithPagination(pagination, where, {
      name: true,
      type: true,
      size: true,
      createdAt: true,
      updatedAt: true,
      url: true,
      is_active: true,
      accessLevel: true,
      permissions: { $elemMatch: { user: user.id } },
    });
  }

  async uploadDocument(documentData: Partial<DocumentFile>, req) {
    const doc = await this.documentsRepository.create(documentData);
    await this.logsService.createLog({
      userId: new Types.ObjectId(req.user.id),
      action: LogAction.CREATED,
      docId: new Types.ObjectId(doc._id as string),
    });
    return doc;
  }

  async getDocument(docId: string, pagination: any) {
    const doc = await this.documentsRepository.findOne({ name: docId });
    if (!doc) {
      throw new NotFoundException(`Document not found`);
    }
    return doc;
  }

  async updateDocumentPermissions(docId: string, updateData: Partial<DocumentFile>, req) {
    // Verify that document exists
    const document = await this.documentsRepository.findOne({ 
      _id: new Types.ObjectId(docId) 
    });
    
    if (!document) {
      throw new NotFoundException(`Document not found`);
    }
    
    // Check if user has permission to modify the document
    // Only ADMIN users can modify document permissions
    if (req.user.role !== 'ADMIN') {
      throw new ForbiddenException(
        'You do not have permission to modify document permissions'
      );
    }

    // Prepare update object with only the fields that are present in updateData
    const updateObject: any = { 
      updatedAt: new Date() 
    };
    
    if (updateData.accessLevel !== undefined) {
      updateObject.accessLevel = updateData.accessLevel;
    }
    
    if (updateData.permissions !== undefined) {
      updateObject.permissions = updateData.permissions;
    }

    // Update the document
    const updatedDoc = await this.documentsRepository.update(
      { _id: new Types.ObjectId(docId) },
      updateObject
    );

    // Log the update action
    await this.logsService.createLog({
      userId: new Types.ObjectId(req.user.id),
      action: LogAction.UPDATED,
      docId: new Types.ObjectId(docId)
    });

    return updatedDoc;
  }
}
