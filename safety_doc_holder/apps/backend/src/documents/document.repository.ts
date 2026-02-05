import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { BaseRepository } from '../common/base.repository';
import { DocumentFile, DocumentFileSchema } from './document.schema';

@Injectable()
export class DocumentsRepository extends BaseRepository<DocumentFile> {
  constructor(@InjectModel(DocumentFileSchema.name) private readonly documentModel: Model<DocumentFile>) {
    super(documentModel);
  }
}
