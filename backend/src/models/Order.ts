import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IOrderItem {
  productId: Types.ObjectId;
  productName: string;
  image?: string;
  color: string;
  size: string;
  quantity: number;
  price: number;
}

export interface IOrder extends Document {
  orderNumber: string;
  customerId: Types.ObjectId;
  branchId?: Types.ObjectId;
  items: IOrderItem[];
  subtotal: number;
  discount: number;
  deliveryPrice: number;
  totalPrice: number;
  customerName: string;
  phone: string;
  address?: string;
  city?: string;
  deliveryMethod: 'courier' | 'pickup';
  deliveryType: 'pickup' | 'delivery' | 'courier';
  paymentMethod: 'cash' | 'cod' | 'card' | 'click' | 'payme';
  paymentStatus: 'Pending' | 'Unpaid' | 'Paid' | 'pending' | 'paid' | 'failed' | 'refunded';
  orderStatus:
    | 'Pending'
    | 'Confirmed'
    | 'Processing'
    | 'Shipped'
    | 'Delivered'
    | 'Cancelled'
    | 'new'
    | 'confirmed'
    | 'processing'
    | 'ready_for_pickup'
    | 'delivering'
    | 'delivered'
    | 'cancelled';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<IOrderItem>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    productName: {
      type: String,
      required: true,
    },
    image: {
      type: String,
      default: '',
    },
    color: {
      type: String,
      required: true,
    },
    size: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    branchId: {
      type: Schema.Types.ObjectId,
      ref: 'Branch',
      default: null,
      index: true,
    },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: [(val: IOrderItem[]) => val.length > 0, 'Order must contain at least one item'],
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
    },
    deliveryPrice: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      trim: true,
    },
    city: {
      type: String,
      trim: true,
      default: 'Tashkent',
    },
    deliveryMethod: {
      type: String,
      enum: ['pickup', 'courier', 'delivery'],
      default: 'courier',
    },
    deliveryType: {
      type: String,
      enum: ['pickup', 'delivery', 'courier'],
      default: 'delivery',
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'cod', 'card', 'click', 'payme', 'Cash', 'COD'],
      default: 'cash',
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Unpaid', 'Paid', 'pending', 'paid', 'failed', 'refunded', 'unpaid'],
      default: 'Unpaid',
      index: true,
    },
    orderStatus: {
      type: String,
      enum: [
        'Pending',
        'Confirmed',
        'Processing',
        'Shipped',
        'Delivered',
        'Cancelled',
        'new',
        'confirmed',
        'processing',
        'ready_for_pickup',
        'delivering',
        'delivered',
        'cancelled',
      ],
      default: 'Pending',
      index: true,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

orderSchema.index({ customerId: 1, branchId: 1, createdAt: -1 });
orderSchema.index({ branchId: 1, createdAt: -1 });
orderSchema.index({ createdAt: -1 });

export const Order = mongoose.model<IOrder>('Order', orderSchema);
