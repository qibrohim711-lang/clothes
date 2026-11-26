import mongoose, { Document, Schema, Model } from 'mongoose';

export interface ISettings extends Document {
  storeName: string;
  logo: string;
  phone: string;
  email: string;
  address: string;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  updatedAt: Date;
}

const settingsSchema = new Schema<ISettings>(
  {
    storeName: {
      type: String,
      required: true,
      default: 'STYLESTORE',
      trim: true,
    },
    logo: {
      type: String,
      default: '',
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      default: '+998 71 200 11 22',
      trim: true,
    },
    email: {
      type: String,
      default: 'concierge@stylestore.uz',
      trim: true,
    },
    address: {
      type: String,
      required: true,
      default: 'Amir Temur Avenue 45, Tashkent, Uzbekistan',
      trim: true,
    },
    deliveryFee: {
      type: Number,
      required: true,
      default: 15,
      min: 0,
    },
    freeDeliveryThreshold: {
      type: Number,
      required: true,
      default: 200,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const Settings: Model<ISettings> =
  mongoose.models.Settings || mongoose.model<ISettings>('Settings', settingsSchema);
export default Settings;
