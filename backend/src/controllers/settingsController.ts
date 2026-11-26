import { Request, Response, NextFunction } from 'express';
import { Settings } from '../models/Settings';
import { AuthRequest } from '../middleware/authMiddleware';

// Public: Get Store Settings
export const getSettings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }

    res.status(200).json({
      success: true,
      settings,
    });
  } catch (error) {
    next(error);
  }
};

// Super Admin Only: Update Store Settings
export const updateSettings = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { storeName, logo, phone, email, address, deliveryFee, freeDeliveryThreshold } = req.body;

    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings();
    }

    if (storeName !== undefined) settings.storeName = storeName;
    if (logo !== undefined) settings.logo = logo;
    if (phone !== undefined) settings.phone = phone;
    if (email !== undefined) settings.email = email;
    if (address !== undefined) settings.address = address;
    if (deliveryFee !== undefined) settings.deliveryFee = Math.max(0, Number(deliveryFee));
    if (freeDeliveryThreshold !== undefined) {
      settings.freeDeliveryThreshold = Math.max(0, Number(freeDeliveryThreshold));
    }

    await settings.save();

    res.status(200).json({
      success: true,
      message: 'Store settings updated successfully',
      settings,
    });
  } catch (error) {
    next(error);
  }
};
