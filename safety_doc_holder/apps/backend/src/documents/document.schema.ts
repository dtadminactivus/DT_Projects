import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { BaseModel } from '../common/base.schema';

export type DocumentFile = DocumentFileSchema & Document;

@Schema()
class DocumentPermission {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  user: Types.ObjectId;

  @Prop({ type: Boolean, default: false })
  canView: boolean;

  @Prop({ type: Boolean, default: false })
  canDownload: boolean;
}

const DocumentPermissionSchema = SchemaFactory.createForClass(DocumentPermission);

@Schema({ timestamps: true })
export class DocumentFileSchema extends BaseModel {
  @Prop({ required: true, unique: true, index: true })
  name: string;

  @Prop({ required: true })
  type: string;

  @Prop({ required: true })
  size: number;

  @Prop({ required: true })
  url: string;

  @Prop({ enum: ['VIEW', 'DOWNLOAD', 'CUSTOM'], default: 'VIEW' })
  accessLevel: string;

  @Prop({ type: [DocumentPermissionSchema] })
  permissions: DocumentPermission[];
}

export const DocumentSchema = SchemaFactory.createForClass(DocumentFileSchema);
