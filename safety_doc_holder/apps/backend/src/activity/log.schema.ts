import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Types } from 'mongoose';

export type LogDocument = Log & Document;

export enum LogAction {
  LOGGED_IN = 'Logged In',
  CREATED = 'Created',
  RE_INVITED = "Re-Invited",
  UPDATED = 'Updated',
  VIEWED = 'Viewed',
  DOWNLOADED = 'Downloaded',
  LOGGED_OUT = 'Logged Out',
}

@Schema({ timestamps: true })
export class Log {
  @Prop({ type: Types.ObjectId, ref: 'User' })
  userId: Types.ObjectId;

  @Prop({ required: true, type: Object })
  user: {
    first_name?: string;
    last_name?: string;
    email: string;
  };

  @Prop({ required: true, enum: LogAction })
  action: LogAction;

  @Prop({ type: Types.ObjectId, ref: 'DocumentFile', required: false })
  docId?: Types.ObjectId | null;
}

export const LogSchema = SchemaFactory.createForClass(Log);
