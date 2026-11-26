import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IDiscount extends Document {
  title: string;
  type: 'percentage' | 'fixed';
  value: number;
  productIds: Types.ObjectId[];
  categoryIds: Types.ObjectId[];
  branchId?: Types.ObjectId | null;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const discountSchema = new Schema<IDiscount>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['percentage', 'fixed'],
      required: true,
    },
    value: {
      type: Number,
      required: true,
      min: 0,
    },
    productIds: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Product',
      },
    ],
    categoryIds: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Category',
      },
    ],
    branchId: {
      type: Schema.Types.ObjectId,
      ref: 'Branch',
      default: null,
      index: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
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

discountSchema.index({ isActive: 1, startDate: 1, endDate: 1 });

export const Discount = mongoose.model<IDiscount>('Discount', discountSchema);
