import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IProductVariant {
  color: string;
  colorHex: string;
  size: string;
  sku: string;
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  description: string;
  sku: string;
  brand: string;
  categoryId: mongoose.Types.ObjectId;
  gender: string;
  season: string;
  price: number;
  discountPrice?: number | null;
  images: string[];
  variants: IProductVariant[];
  rating: number;
  reviewCount: number;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const variantSchema = new Schema<IProductVariant>(
  {
    color: { type: String, required: true },
    colorHex: { type: String, required: true },
    size: { type: String, required: true },
    sku: { type: String, required: true },
  },
  { _id: false }
);

const productSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      index: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    sku: {
      type: String,
      required: [true, 'SKU is required'],
      unique: true,
      trim: true,
      index: true,
    },
    brand: {
      type: String,
      required: [true, 'Brand name is required'],
      index: true,
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category reference is required'],
      index: true,
    },
    gender: {
      type: String,
      required: true,
      enum: ['Men', 'Women', 'Kids', 'Unisex'],
      index: true,
    },
    season: {
      type: String,
      required: true,
      enum: ['Spring', 'Summer', 'Autumn', 'Winter', 'All-Season'],
      index: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
      index: true,
    },
    discountPrice: {
      type: Number,
      default: null,
      min: 0,
      index: true,
    },
    images: {
      type: [String],
      required: [true, 'At least one product image is required'],
    },
    variants: {
      type: [variantSchema],
      default: [],
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
      index: true,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    isNewArrival: {
      type: Boolean,
      default: false,
      index: true,
    },
    isBestSeller: {
      type: Boolean,
      default: false,
      index: true,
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

// Compound text index for fast search queries by name and brand
productSchema.index({ name: 'text', brand: 'text', description: 'text' });

export const Product: Model<IProduct> = mongoose.models.Product || mongoose.model<IProduct>('Product', productSchema);
export default Product;
