import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IBranch extends Document {
  name: string;
  address: string;
  phone: string;
  workingHours: string;
  managerId?: mongoose.Types.ObjectId | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const branchSchema = new Schema<IBranch>(
  {
    name: {
      type: String,
      required: [true, 'Branch name is required'],
      trim: true,
    },
    address: {
      type: String,
      required: [true, 'Branch address is required'],
    },
    phone: {
      type: String,
      required: [true, 'Branch phone is required'],
    },
    workingHours: {
      type: String,
      required: [true, 'Working hours are required'],
      default: 'Mon - Sat: 10:00 - 20:00 | Sun: 11:00 - 18:00',
    },
    managerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Branch: Model<IBranch> = mongoose.models.Branch || mongoose.model<IBranch>('Branch', branchSchema);
export default Branch;
