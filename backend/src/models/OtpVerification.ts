import { Document, Model, Schema, model, models } from 'mongoose';

export interface IOtpVerification extends Document {
  email: string;
  codeHash: string;
  purpose: 'registration' | 'login';
  userId?: import('mongoose').Types.ObjectId;
  pendingUserData?: { firstName: string; lastName: string; phone: string; hashedPassword: string };
  attempts: number;
  expiresAt: Date;
}

const otpVerificationSchema = new Schema<IOtpVerification>({
  email: { type: String, lowercase: true, trim: true, required: true, index: true, unique: true },
  codeHash: { type: String, required: true },
  purpose: { type: String, enum: ['registration', 'login'], default: 'registration', required: true, index: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User' },
  pendingUserData: {
    firstName: { type: String },
    lastName: { type: String },
    phone: { type: String },
    hashedPassword: { type: String },
  },
  attempts: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, expires: 0 },
}, { timestamps: true });

export const OtpVerification: Model<IOtpVerification> = (models.OtpVerification as Model<IOtpVerification>) || model<IOtpVerification>('OtpVerification', otpVerificationSchema);
