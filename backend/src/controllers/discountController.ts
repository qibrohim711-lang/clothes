import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { Discount } from '../models/Discount';
import { AuthRequest } from '../middleware/authMiddleware';

export const discountSchema = z.object({
  title: z.string().min(2, 'Discount title is required'),
  type: z.enum(['percentage', 'fixed']),
  value: z.number().min(0, 'Discount value must be non-negative'),
  productIds: z.array(z.string()).optional().default([]),
  categoryIds: z.array(z.string()).optional().default([]),
  branchId: z.string().nullable().optional(),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  isActive: z.boolean().optional().default(true),
});

const computeDiscountStatus = (d: { isActive: boolean; startDate: Date; endDate: Date }): string => {
  if (!d.isActive) return 'Inactive';
  const now = new Date();
  if (now < new Date(d.startDate)) return 'Scheduled';
  if (now > new Date(d.endDate)) return 'Expired';
  return 'Active';
};

// 1. Get All Discounts (with automated status badge)
export const getDiscounts = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const query: any = {};
    if (req.user.role === 'branch_admin' && req.user.branchId) {
      query.$or = [{ branchId: null }, { branchId: { $exists: false } }, { branchId: req.user.branchId }];
    }

    const discounts = await Discount.find(query)
      .populate('productIds', 'name sku price images')
      .populate('categoryIds', 'name slug')
      .populate('branchId', 'name')
      .sort({ createdAt: -1 })
      .lean();

    const formatted = discounts.map((d) => ({
      ...d,
      computedStatus: computeDiscountStatus(d),
    }));

    res.status(200).json({
      success: true,
      count: formatted.length,
      discounts: formatted,
    });
  } catch (error) {
    next(error);
  }
};

// 2. Create Discount
export const createDiscount = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { title, type, value, productIds, categoryIds, branchId, startDate, endDate, isActive } = req.body;

    if (type === 'percentage' && value > 95) {
      res.status(400).json({ success: false, message: 'Percentage discount cannot exceed 95%' });
      return;
    }

    if (new Date(endDate) <= new Date(startDate)) {
      res.status(400).json({ success: false, message: 'End date must be after start date' });
      return;
    }

    const assignedBranchId =
      req.user.role === 'branch_admin' && req.user.branchId ? req.user.branchId : branchId || null;

    const discount = await Discount.create({
      title,
      type,
      value,
      productIds: productIds || [],
      categoryIds: categoryIds || [],
      branchId: assignedBranchId,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      isActive: isActive !== undefined ? isActive : true,
    });

    const populated = await Discount.findById(discount._id)
      .populate('productIds', 'name sku price images')
      .populate('categoryIds', 'name slug')
      .populate('branchId', 'name')
      .lean();

    res.status(201).json({
      success: true,
      message: 'Discount campaign created successfully',
      discount: populated ? { ...populated, computedStatus: computeDiscountStatus(populated) } : discount,
    });
  } catch (error) {
    next(error);
  }
};

// 3. Update Discount
export const updateDiscount = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { id } = req.params;
    const existing = await Discount.findById(id);

    if (!existing) {
      res.status(404).json({ success: false, message: 'Discount not found' });
      return;
    }

    // Branch admin ownership check
    if (req.user.role === 'branch_admin') {
      if (!existing.branchId || (req.user.branchId && existing.branchId.toString() !== req.user.branchId.toString())) {
        res.status(403).json({
          success: false,
          message: 'Forbidden: Branch admin can only edit discounts assigned to their branch',
        });
        return;
      }
    }

    const updatePayload = { ...req.body };
    if (updatePayload.startDate) updatePayload.startDate = new Date(updatePayload.startDate);
    if (updatePayload.endDate) updatePayload.endDate = new Date(updatePayload.endDate);

    const updated = await Discount.findByIdAndUpdate(id, updatePayload, {
      new: true,
      runValidators: true,
    })
      .populate('productIds', 'name sku price images')
      .populate('categoryIds', 'name slug')
      .populate('branchId', 'name')
      .lean();

    res.status(200).json({
      success: true,
      message: 'Discount updated successfully',
      discount: updated ? { ...updated, computedStatus: computeDiscountStatus(updated) } : updated,
    });
  } catch (error) {
    next(error);
  }
};

// 4. Delete Discount
export const deleteDiscount = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { id } = req.params;
    const existing = await Discount.findById(id);

    if (!existing) {
      res.status(404).json({ success: false, message: 'Discount not found' });
      return;
    }

    if (req.user.role === 'branch_admin') {
      if (!existing.branchId || (req.user.branchId && existing.branchId.toString() !== req.user.branchId.toString())) {
        res.status(403).json({
          success: false,
          message: 'Forbidden: Branch admin can only delete discounts assigned to their branch',
        });
        return;
      }
    }

    await Discount.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Discount campaign deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
