import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { Inventory } from '../models/Inventory';
import { InventoryLog } from '../models/InventoryLog';
import { Product } from '../models/Product';
import { Branch } from '../models/Branch';
import { AuthRequest } from '../middleware/authMiddleware';

export const stockMovementSchema = z.object({
  productId: z.string().min(1, 'Product ID is required'),
  branchId: z.string().min(1, 'Branch ID is required'),
  color: z.string().min(1, 'Color is required'),
  size: z.string().min(1, 'Size is required'),
  quantity: z.number().int().min(1, 'Quantity must be at least 1'),
  reason: z.string().min(2, 'Reason is required'),
});

// 1. Get Inventory with Low Stock & Branch Scoping
export const getInventory = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { branchId, productId, lowStock } = req.query;
    const query: any = {};

    // Branch scoping for branch_admin & warehouse_manager
    if (
      (req.user.role === 'branch_admin' || req.user.role === 'warehouse_manager') &&
      req.user.branchId
    ) {
      query.branchId = req.user.branchId;
    } else if (branchId) {
      query.branchId = branchId;
    }

    if (productId) {
      query.productId = productId;
    }

    if (lowStock === 'true') {
      query.$expr = { $lte: [{ $subtract: ['$stock', '$reservedStock'] }, 5] };
    }

    const inventory = await Inventory.find(query)
      .populate('productId', 'name brand images sku price')
      .populate('branchId', 'name address phone')
      .sort({ updatedAt: -1 })
      .lean();

    const formatted = inventory.map((inv) => ({
      ...inv,
      availableStock: Math.max(0, inv.stock - inv.reservedStock),
    }));

    res.status(200).json({
      success: true,
      count: formatted.length,
      inventory: formatted,
    });
  } catch (error) {
    next(error);
  }
};

// 2. Stock In (Restock / Replenishment)
export const stockIn = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { productId, branchId, color, size, quantity, reason } = req.body;

    // Enforce branch restriction for branch_admin & warehouse_manager
    if (
      (req.user.role === 'branch_admin' || req.user.role === 'warehouse_manager') &&
      req.user.branchId &&
      req.user.branchId.toString() !== branchId
    ) {
      res.status(403).json({
        success: false,
        message: 'Forbidden: You can only adjust inventory for your assigned branch',
      });
      return;
    }

    // Verify product & branch
    const [product, branch] = await Promise.all([
      Product.findById(productId),
      Branch.findById(branchId),
    ]);

    if (!product || !branch) {
      res.status(400).json({ success: false, message: 'Invalid product or branch ID' });
      return;
    }

    // Find or create inventory item
    let inventory = await Inventory.findOne({ productId, branchId, color, size });
    const previousStock = inventory ? inventory.stock : 0;

    if (!inventory) {
      inventory = await Inventory.create({
        productId,
        branchId,
        color,
        size,
        stock: quantity,
        reservedStock: 0,
      });
    } else {
      inventory.stock += quantity;
      await inventory.save();
    }

    // Write movement log
    await InventoryLog.create({
      productId,
      branchId,
      color,
      size,
      previousStock,
      change: quantity,
      newStock: inventory.stock,
      reason: reason || 'Restock',
      createdBy: req.user._id,
    });

    res.status(200).json({
      success: true,
      message: `Added ${quantity} units of ${color} / ${size} to ${branch.name}`,
      inventory: {
        ...inventory.toObject(),
        availableStock: inventory.stock - inventory.reservedStock,
      },
    });
  } catch (error) {
    next(error);
  }
};

// 3. Stock Out (Damage, Transfer out, or Adjustment)
export const stockOut = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { productId, branchId, color, size, quantity, reason } = req.body;

    // Enforce branch restriction for branch_admin & warehouse_manager
    if (
      (req.user.role === 'branch_admin' || req.user.role === 'warehouse_manager') &&
      req.user.branchId &&
      req.user.branchId.toString() !== branchId
    ) {
      res.status(403).json({
        success: false,
        message: 'Forbidden: You can only deduct inventory from your assigned branch',
      });
      return;
    }

    const inventory = await Inventory.findOne({ productId, branchId, color, size });

    if (!inventory) {
      res.status(404).json({ success: false, message: 'Inventory record not found for this variant' });
      return;
    }

    const availableStock = inventory.stock - inventory.reservedStock;
    if (availableStock < quantity) {
      res.status(400).json({
        success: false,
        message: `Cannot deduct ${quantity} units. Only ${availableStock} unreserved unit(s) available.`,
      });
      return;
    }

    const previousStock = inventory.stock;
    inventory.stock -= quantity;
    await inventory.save();

    // Write movement log
    await InventoryLog.create({
      productId,
      branchId,
      color,
      size,
      previousStock,
      change: -quantity,
      newStock: inventory.stock,
      reason: reason || 'Stock Out Adjustment',
      createdBy: req.user._id,
    });

    res.status(200).json({
      success: true,
      message: `Deducted ${quantity} units of ${color} / ${size}`,
      inventory: {
        ...inventory.toObject(),
        availableStock: inventory.stock - inventory.reservedStock,
      },
    });
  } catch (error) {
    next(error);
  }
};

// 4. Get Inventory Logs
export const getInventoryLogs = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { branchId, productId, page = 1, limit = 20 } = req.query;
    const query: any = {};

    if (
      (req.user.role === 'branch_admin' || req.user.role === 'warehouse_manager') &&
      req.user.branchId
    ) {
      query.branchId = req.user.branchId;
    } else if (branchId) {
      query.branchId = branchId;
    }

    if (productId) {
      query.productId = productId;
    }

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.max(1, Math.min(100, Number(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [logs, total] = await Promise.all([
      InventoryLog.find(query)
        .populate('productId', 'name sku images brand')
        .populate('branchId', 'name address')
        .populate('createdBy', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      InventoryLog.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      count: logs.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      logs,
    });
  } catch (error) {
    next(error);
  }
};
