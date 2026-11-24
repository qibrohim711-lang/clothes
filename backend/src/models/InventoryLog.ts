import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IInventoryLog extends Document {
  productId: Types.ObjectId;
  branchId: Types.ObjectId;
  color: string;
  size: string;
  previousStock: number;
  change: number;
  newStock: number;
  reason: 'sale' | 'restock' | 'transfer_in' | 'transfer_out' | 'adjustment' | 'return';
  referenceId?: string; // Order ID or transfer ID
  createdBy: Types.ObjectId;
  createdAt: Date;
}

const inventoryLogSchema = new Schema<IInventoryLog>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    branchId: {
      type: Schema.Types.ObjectId,
      ref: 'Branch',
      required: true,
      index: true,
    },
    color: {
      type: String,
      required: true,
      trim: true,
    },
    size: {
      type: String,
      required: true,
      trim: true,
    },
    previousStock: {
      type: Number,
      required: true,
    },
    change: {
      type: Number,
      required: true,
    },
    newStock: {
      type: Number,
      required: true,
    },
    reason: {
      type: String,
      enum: ['sale', 'restock', 'transfer_in', 'transfer_out', 'adjustment', 'return'],
      required: true,
    },
    referenceId: {
      type: String,
      trim: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

export const InventoryLog = mongoose.model<IInventoryLog>('InventoryLog', inventoryLogSchema);
