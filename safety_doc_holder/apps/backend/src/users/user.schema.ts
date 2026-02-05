import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ default: Date.now() })
  created_at: Date;

  @Prop({ enum: ['ADMIN', 'USER'], default: 'USER' })
  role: string;

  @Prop({ default: true })
  is_active: boolean;

  @Prop({ default: false })
  isVerified: boolean;

  @Prop()
  first_name?: string;

  @Prop()
  last_name?: string;

  @Prop()
  last_login?: Date;

  @Prop()
  otp?: string;

  @Prop()
  otpExpiry?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);
