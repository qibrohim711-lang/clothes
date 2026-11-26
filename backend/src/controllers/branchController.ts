import { Request, Response, NextFunction } from 'express';
import { Branch } from '../models/Branch';
import { Inventory } from '../models/Inventory';
import { Order } from '../models/Order';
import { User } from '../models/User';
import { AuthRequest } from '../middleware/authMiddleware';

// 1. Get All Branches with Manager Details, Stock Count & Sales Summary
export const getBranches = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const includeInactive = req.query.includeInactive === 'true';
    const query: any = includeInactive ? {} : { isActive: true };

    const branches = await Branch.find(query)
      .populate('managerId', 'firstName lastName email phone role')
      .sort({ createdAt: 1 })
      .lean();

    const branchIds = branches.map((b) => b._id);

    const [stockAgg, orderAgg] = await Promise.all([
      Inventory.aggregate([
        { $match: { branchId: { $in: branchIds } } },
        {
          $group: {
            _id: '$branchId',
            totalStock: { $sum: '$stock' },
            reservedStock: { $sum: '$reservedStock' },
            variantsCount: { $sum: 1 },
          },
        },
      ]),
      Order.aggregate([
        {
          $match: {
            branchId: { $in: branchIds },
            orderStatus: { $nin: ['Cancelled', 'cancelled'] },
          },
        },
        {
          $group: {
            _id: '$branchId',
            totalOrders: { $sum: 1 },
            totalSales: { $sum: '$totalPrice' },
          },
        },
      ]),
    ]);

    const stockMap = new Map<string, any>();
    stockAgg.forEach((s) => stockMap.set(s._id.toString(), s));

    const orderMap = new Map<string, any>();
    orderAgg.forEach((o) => orderMap.set(o._id.toString(), o));

    const enrichedBranches = branches.map((b) => {
      const s = stockMap.get(b._id.toString()) || { totalStock: 0, reservedStock: 0, variantsCount: 0 };
      const o = orderMap.get(b._id.toString()) || { totalOrders: 0, totalSales: 0 };

      return {
        ...b,
        totalStock: s.totalStock,
        reservedStock: s.reservedStock,
        availableStock: Math.max(0, s.totalStock - s.reservedStock),
        variantsCount: s.variantsCount,
        totalOrders: o.totalOrders,
        totalSales: Math.round(o.totalSales * 100) / 100,
      };
    });

    res.status(200).json({
      success: true,
      count: enrichedBranches.length,
      branches: enrichedBranches,
    });
  } catch (error) {
    next(error);
  }
};

// 2. Get Eligible Branch Managers (super_admin only)
export const getBranchManagers = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const staff = await User.find({
      role: { $in: ['branch_admin', 'super_admin', 'warehouse_manager'] },
      isActive: true,
    })
      .select('firstName lastName email phone role branchId')
      .lean();

    res.status(200).json({
      success: true,
      staff,
    });
  } catch (error) {
    next(error);
  }
};

// 3. Get Single Branch
export const getBranchById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const branch = await Branch.findById(id).populate('managerId', 'firstName lastName email phone');

    if (!branch) {
      res.status(404).json({ success: false, message: 'Branch not found' });
      return;
    }

    res.status(200).json({
      success: true,
      branch,
    });
  } catch (error) {
    next(error);
  }
};

// 4. Create Branch (super_admin only)
export const createBranch = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, address, phone, workingHours, managerId, isActive } = req.body;
    const branch = await Branch.create({
      name,
      address,
      phone,
      workingHours,
      managerId: managerId || null,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    if (managerId) {
      await User.findByIdAndUpdate(managerId, { branchId: branch._id });
    }

    const populated = await Branch.findById(branch._id).populate('managerId', 'firstName lastName email phone').lean();

    res.status(201).json({
      success: true,
      message: 'Branch created successfully',
      branch: populated || branch,
    });
  } catch (error) {
    next(error);
  }
};

// 5. Update Branch (super_admin only)
export const updateBranch = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, address, phone, workingHours, managerId, isActive } = req.body;

    const updateFields: any = {};
    if (name !== undefined) updateFields.name = name;
    if (address !== undefined) updateFields.address = address;
    if (phone !== undefined) updateFields.phone = phone;
    if (workingHours !== undefined) updateFields.workingHours = workingHours;
    if (managerId !== undefined) updateFields.managerId = managerId || null;
    if (typeof isActive === 'boolean') updateFields.isActive = isActive;

    const branch = await Branch.findByIdAndUpdate(id, updateFields, { new: true, runValidators: true })
      .populate('managerId', 'firstName lastName email phone');

    if (!branch) {
      res.status(404).json({ success: false, message: 'Branch not found' });
      return;
    }

    if (managerId) {
      await User.findByIdAndUpdate(managerId, { branchId: branch._id });
    }

    res.status(200).json({
      success: true,
      message: 'Branch updated successfully',
      branch,
    });
  } catch (error) {
    next(error);
  }
};

// 6. Deactivate Branch (super_admin only)
export const deleteBranch = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const branch = await Branch.findByIdAndUpdate(id, { isActive: false }, { new: true });

    if (!branch) {
      res.status(404).json({ success: false, message: 'Branch not found' });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Branch deactivated successfully',
      branch,
    });
  } catch (error) {
    next(error);
  }
};
