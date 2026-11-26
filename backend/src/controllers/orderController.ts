import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { Order, IOrderItem } from '../models/Order';
import { Product } from '../models/Product';
import { Inventory } from '../models/Inventory';
import { InventoryLog } from '../models/InventoryLog';
import { Branch } from '../models/Branch';
import { AuthRequest } from '../middleware/authMiddleware';

export const createOrderSchema = z.object({
  branchId: z.string().min(1, 'Branch ID is required'),
  items: z
    .array(
      z.object({
        productId: z.string().min(1, 'Product ID is required'),
        color: z.string().min(1, 'Color is required'),
        size: z.string().min(1, 'Size is required'),
        quantity: z.number().int().min(1, 'Quantity must be at least 1'),
      })
    )
    .min(1, 'At least one item is required in the order'),
  customerName: z.string().min(2, 'Customer name is required'),
  phone: z.string().min(7, 'Valid phone number is required'),
  deliveryMethod: z.enum(['courier', 'pickup']).default('courier'),
  address: z.string().optional(),
  city: z.string().optional().default('Tashkent'),
  paymentMethod: z.enum(['cash', 'cod', 'card', 'click', 'payme', 'Cash', 'COD']).default('cash'),
  notes: z.string().optional(),
});

export const updateStatusSchema = z.object({
  status: z.enum(['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled']),
});

// 1. Create Order with Zero-Trust Calculation & Atomic Reservation
export const createOrder = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const {
      branchId,
      items,
      customerName,
      phone,
      deliveryMethod,
      address,
      city,
      paymentMethod,
      notes,
    } = req.body;

    if (deliveryMethod === 'courier' && (!address || address.trim() === '')) {
      res.status(400).json({
        success: false,
        message: 'Delivery address is required when selecting courier delivery',
      });
      return;
    }

    // Verify branch existence
    const branch = await Branch.findOne({ _id: branchId, isActive: true });
    if (!branch) {
      res.status(400).json({
        success: false,
        message: 'Selected branch is invalid or inactive',
      });
      return;
    }

    // Zero-Trust: Fetch each product and verify availability & unit price
    const orderItems: IOrderItem[] = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await Product.findOne({ _id: item.productId, isActive: true });
      if (!product) {
        res.status(400).json({
          success: false,
          message: `Product '${item.productId}' is not available or has been discontinued`,
        });
        return;
      }

      // Check variant existence
      const variantExists = product.variants.some(
        (v) => v.color.toLowerCase() === item.color.toLowerCase() && v.size.toLowerCase() === item.size.toLowerCase()
      );
      if (!variantExists) {
        res.status(400).json({
          success: false,
          message: `Variant (${item.color} / ${item.size}) does not exist for product '${product.name}'`,
        });
        return;
      }

      // Calculate unit price strictly from database
      const unitPrice =
        product.discountPrice !== null && product.discountPrice !== undefined && product.discountPrice > 0
          ? product.discountPrice
          : product.price;

      const itemTotal = unitPrice * item.quantity;
      subtotal += itemTotal;

      orderItems.push({
        productId: product._id as any,
        productName: product.name,
        image: product.images?.[0] || '',
        color: item.color,
        size: item.size,
        quantity: item.quantity,
        price: unitPrice,
      });
    }

    // Atomic Stock Reservation Loop with Rollback on Failure
    const reservedItems: Array<{ productId: string; branchId: string; color: string; size: string; quantity: number }> =
      [];

    for (const item of items) {
      const updatedInv = await Inventory.findOneAndUpdate(
        {
          productId: item.productId,
          branchId,
          color: item.color,
          size: item.size,
          $expr: { $gte: [{ $subtract: ['$stock', '$reservedStock'] }, item.quantity] },
        },
        {
          $inc: { reservedStock: item.quantity },
        },
        { new: true }
      );

      if (!updatedInv) {
        // Rollback all previously reserved items in this order
        for (const resItem of reservedItems) {
          await Inventory.findOneAndUpdate(
            {
              productId: resItem.productId,
              branchId: resItem.branchId,
              color: resItem.color,
              size: resItem.size,
            },
            { $inc: { reservedStock: -resItem.quantity } }
          );
        }

        // Get current available stock for helpful error message
        const currentInv = await Inventory.findOne({
          productId: item.productId,
          branchId,
          color: item.color,
          size: item.size,
        });

        const available = currentInv ? Math.max(0, currentInv.stock - currentInv.reservedStock) : 0;

        res.status(400).json({
          success: false,
          message: `Insufficient stock for ${item.color} / ${item.size} at ${branch.name}. Only ${available} item(s) available.`,
        });
        return;
      }

      reservedItems.push({
        productId: item.productId,
        branchId,
        color: item.color,
        size: item.size,
        quantity: item.quantity,
      });
    }

    // Delivery fee: $15 for courier delivery, $0 for store pickup
    const deliveryPrice = deliveryMethod === 'courier' ? 15 : 0;
    const totalPrice = subtotal + deliveryPrice;

    // Generate unique orderNumber: ORD-2026-XXXXXX
    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    const orderNumber = `ORD-${new Date().getFullYear()}-${randomSuffix}`;

    const order = await Order.create({
      orderNumber,
      customerId: req.user._id,
      branchId,
      items: orderItems,
      subtotal,
      discount: 0,
      deliveryPrice,
      totalPrice,
      customerName,
      phone,
      deliveryMethod,
      deliveryType: deliveryMethod === 'courier' ? 'delivery' : 'pickup',
      address: deliveryMethod === 'courier' ? address : branch.address,
      city: city || 'Tashkent',
      paymentMethod: paymentMethod.toLowerCase(),
      paymentStatus: 'Unpaid',
      orderStatus: 'Pending',
      notes: notes || '',
    });

    res.status(201).json({
      success: true,
      message: 'Order created successfully and stock reserved',
      order,
    });
  } catch (error) {
    next(error);
  }
};

// 2. Get Customer's Own Orders
export const getMyOrders = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const orders = await Order.find({ customerId: req.user._id })
      .populate('branchId', 'name address phone workingHours')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

// 3. Get Single Order Details with Ownership/Admin Verification
export const getOrderById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { id } = req.params;
    let query: any = {};

    if (mongoose.Types.ObjectId.isValid(id)) {
      query = { $or: [{ _id: id }, { orderNumber: id }] };
    } else {
      query = { orderNumber: id };
    }

    const order = await Order.findOne(query)
      .populate('branchId', 'name address phone workingHours')
      .populate('customerId', 'firstName lastName email phone')
      .populate('items.productId', 'name slug images brand')
      .lean();

    if (!order) {
      res.status(404).json({ success: false, message: 'Order not found' });
      return;
    }

    // Customers can view ONLY their own orders (TZ 9.8)
    if (req.user.role === 'customer' && order.customerId) {
      const orderCustomerId = (order.customerId as any)._id
        ? (order.customerId as any)._id.toString()
        : order.customerId.toString();

      if (orderCustomerId !== req.user._id.toString()) {
        res.status(403).json({
          success: false,
          message: 'Forbidden: You do not have permission to view this order',
        });
        return;
      }
    }

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    next(error);
  }
};

// 4. Cancel Order & Automatically Release Reserved Stock
export const cancelOrder = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { id } = req.params;
    const order = await Order.findById(id);

    if (!order) {
      res.status(404).json({ success: false, message: 'Order not found' });
      return;
    }

    // Role-based cancellation permissions
    const normalizedStatus = order.orderStatus.toLowerCase();

    if (req.user.role === 'customer') {
      if (order.customerId.toString() !== req.user._id.toString()) {
        res.status(403).json({ success: false, message: 'Forbidden: You cannot cancel this order' });
        return;
      }

      if (normalizedStatus !== 'pending' && normalizedStatus !== 'confirmed') {
        res.status(400).json({
          success: false,
          message: `Cannot cancel an order in '${order.orderStatus}' status. Only Pending or Confirmed orders can be cancelled.`,
        });
        return;
      }
    } else {
      // Admins cannot cancel already delivered or cancelled orders
      if (normalizedStatus === 'delivered' || normalizedStatus === 'cancelled') {
        res.status(400).json({
          success: false,
          message: `Cannot cancel an order that is already '${order.orderStatus}'.`,
        });
        return;
      }
    }

    // Release reserved stock for every item in this order
    for (const item of order.items) {
      if (order.branchId) {
        await Inventory.findOneAndUpdate(
          {
            productId: item.productId,
            branchId: order.branchId,
            color: item.color,
            size: item.size,
          },
          {
            $inc: { reservedStock: -item.quantity },
          }
        );
      }
    }

    order.orderStatus = 'Cancelled';
    await order.save();

    res.status(200).json({
      success: true,
      message: 'Order cancelled successfully and reserved stock released',
      order,
    });
  } catch (error) {
    next(error);
  }
};

// 5. Update Order Status & Handle Stock Deductions / Finalizations (Admin)
export const updateOrderStatus = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { id } = req.params;
    const { status } = req.body;
    const order = await Order.findById(id);

    if (!order) {
      res.status(404).json({ success: false, message: 'Order not found' });
      return;
    }

    const previousStatus = order.orderStatus;
    const isNowDelivered = status === 'Delivered';
    const isNowCancelled = status === 'Cancelled';
    const wasDelivered = previousStatus === 'Delivered';
    const wasCancelled = previousStatus === 'Cancelled';

    if (wasDelivered && isNowCancelled) {
      res.status(400).json({
        success: false,
        message: 'Cannot cancel an order that has already been delivered',
      });
      return;
    }

    // 1. If transitioning to Delivered: permanently deduct stock and reservedStock, log to InventoryLog
    if (isNowDelivered && !wasDelivered) {
      for (const item of order.items) {
        if (order.branchId) {
          const inv = await Inventory.findOneAndUpdate(
            {
              productId: item.productId,
              branchId: order.branchId,
              color: item.color,
              size: item.size,
            },
            {
              $inc: { stock: -item.quantity, reservedStock: -item.quantity },
            },
            { new: true }
          );

          if (inv) {
            await InventoryLog.create({
              productId: item.productId,
              branchId: order.branchId,
              color: item.color,
              size: item.size,
              previousStock: inv.stock + item.quantity,
              change: -item.quantity,
              newStock: inv.stock,
              reason: `Order Delivered #${order.orderNumber}`,
              referenceId: order.orderNumber,
              createdBy: req.user._id,
            });
          }
        }
      }
      order.paymentStatus = 'Paid';
    }

    // 2. If transitioning to Cancelled (from a non-delivered, non-cancelled state): release reservedStock
    if (isNowCancelled && !wasCancelled && !wasDelivered) {
      for (const item of order.items) {
        if (order.branchId) {
          await Inventory.findOneAndUpdate(
            {
              productId: item.productId,
              branchId: order.branchId,
              color: item.color,
              size: item.size,
            },
            {
              $inc: { reservedStock: -item.quantity },
            }
          );
        }
      }
    }

    order.orderStatus = status;
    await order.save();

    res.status(200).json({
      success: true,
      message: `Order status updated to '${status}' successfully`,
      order,
    });
  } catch (error) {
    next(error);
  }
};

// 6. Get All Orders (Admin with Branch Scoping)
export const getAllOrders = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { status, search, page = 1, limit = 20 } = req.query;
    const query: any = {};

    // Branch scoping for branch_admin
    if (req.user.role === 'branch_admin' && req.user.branchId) {
      query.branchId = req.user.branchId;
    }

    if (status) {
      query.orderStatus = status;
    }

    if (search && typeof search === 'string' && search.trim() !== '') {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ orderNumber: regex }, { customerName: regex }, { phone: regex }];
    }

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.max(1, Math.min(100, Number(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate('branchId', 'name address phone')
        .populate('customerId', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Order.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      count: orders.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      orders,
    });
  } catch (error) {
    next(error);
  }
};
