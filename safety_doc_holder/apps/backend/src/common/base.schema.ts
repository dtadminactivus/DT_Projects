import { Prop, Schema } from '@nestjs/mongoose';
import { Types } from 'mongoose';

@Schema()
export class BaseModel {
  @Prop({ default: true })
  is_active: boolean;

  @Prop({ default: Date.now })
  created_at: Date;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  created_by: Types.ObjectId;

  @Prop()
  updated_at?: Date;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  updated_by?: Types.ObjectId;
}
