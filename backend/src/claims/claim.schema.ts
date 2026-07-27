import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ClaimDocument = Claim & Document;

export enum ClaimStatus {
  PENDING = 'Pending',
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
}

@Schema({ timestamps: true })
export class Claim {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  email: string;

  @Prop({ required: true })
  claimAmount: number;

  @Prop({ required: true })
  description: string;

  @Prop({ type: String, enum: ClaimStatus, default: ClaimStatus.PENDING })
  status: ClaimStatus;

  @Prop({ default: null })
  approvedAmount: number;

  @Prop({ default: null })
  insurerComments: string;

  @Prop({ default: null })
  documentPath: string;

  @Prop({ default: null })
  documentName: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  patientId: Types.ObjectId;

  @Prop()
  submissionDate: Date;
}

export const ClaimSchema = SchemaFactory.createForClass(Claim);
