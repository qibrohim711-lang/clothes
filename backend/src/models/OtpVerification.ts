import { Document, Model, Schema, model, models } from 'mongoose';

export interface IOtpVerification extends Document {
  email: string;
  codeHash: string;
  pendingUserData: { firstName: string; lastName: string; phone: string; hashedPassword: string };
  attempts: number;
  expiresAt: Date;
}

const otpVerificationSchema = new Schema<IOtpVerification>({
  email: { type: String, lowercase: true, trim: true, required: true, index: true, unique: true },
  codeHash: { type: String, required: true },
  pendingUserData: {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    phone: { type: String, required: true },
    hashedPassword: { type: String, required: true },
  },
  attempts: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, expires: 0 },
}, { timestamps: true });

export const OtpVerification: Model<IOtpVerification> = (models.OtpVerification as Model<IOtpVerification>) || model<IOtpVerification>('OtpVerification', otpVerificationSchema);
