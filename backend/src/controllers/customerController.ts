import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { User } from '../models/User';
import { Order } from '../models/Order';
import { AuthRequest } from '../middleware/authMiddleware';

// 1. Get All Customers with Order Count & Total Spent
export const getCustomers = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { search, isActive, page = 1, limit = 50 } = req.query;
    const query: any = { role: 'customer' };

    if (search && typeof search === 'string' && search.trim() !== '') {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { firstName: regex },
        { lastName: regex },
        { email: regex },
        { phone: regex },
      ];
    }

    if (isActive !== undefined && isActive !== '') {
      query.isActive = isActive === 'true';
    }

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.max(1, Math.min(100, Number(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [customers, total] = await Promise.all([
      User.find(query).select('-password').sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
      User.countDocuments(query),
    ]);

    const customerIds = customers.map((c) => c._id);

    // Aggregate ordersCount & totalSpent from non-cancelled orders
    const orderMatch: any = {
      customerId: { $in: customerIds },
      orderStatus: { $nin: ['Cancelled', 'cancelled'] },
    };

    if (req.user.role === 'branch_admin' && req.user.branchId) {
      orderMatch.branchId = req.user.branchId;
    }

    const orderStats = await Order.aggregate([
      { $match: orderMatch },
      {
        $group: {
          _id: '$customerId',
          ordersCount: { $sum: 1 },
          totalSpent: { $sum: '$totalPrice' },
          lastOrderDate: { $max: '$createdAt' },
        },
      },
    ]);

    const statsMap = new Map<string, { ordersCount: number; totalSpent: number; lastOrderDate?: Date }>();
    for (const stat of orderStats) {
      statsMap.set(stat._id.toString(), {
        ordersCount: stat.ordersCount,
        totalSpent: Math.round(stat.totalSpent * 100) / 100,
        lastOrderDate: stat.lastOrderDate,
      });
    }

    const enrichedCustomers = customers.map((cust) => {
      const stats = statsMap.get(cust._id.toString()) || { ordersCount: 0, totalSpent: 0 };
      return {
        ...cust,
        ordersCount: stats.ordersCount,
        totalSpent: stats.totalSpent,
        lastOrderDate: stats.lastOrderDate || null,
      };
    });

    res.status(200).json({
      success: true,
      count: enrichedCustomers.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      customers: enrichedCustomers,
    });
  } catch (error) {
    next(error);
  }
};

// 2. Get Single Customer + Full Order History
export const getCustomerById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ success: false, message: 'Invalid customer ID' });
      return;
    }

    const customer = await User.findOne({ _id: id, role: 'customer' }).select('-password').lean();
    if (!customer) {
      res.status(404).json({ success: false, message: 'Customer not found' });
      return;
    }

    const orderQuery: any = { customerId: customer._id };
    if (req.user.role === 'branch_admin' && req.user.branchId) {
      orderQuery.branchId = req.user.branchId;
    }

    const orders = await Order.find(orderQuery)
      .populate('branchId', 'name address phone')
      .sort({ createdAt: -1 })
      .lean();

    const nonCancelledOrders = orders.filter(
      (o) => o.orderStatus !== 'Cancelled' && o.orderStatus !== 'cancelled'
    );

    const ordersCount = nonCancelledOrders.length;
    const totalSpent =
      Math.round(nonCancelledOrders.reduce((acc, o) => acc + (o.totalPrice || 0), 0) * 100) / 100;

    res.status(200).json({
      success: true,
      customer: {
        ...customer,
        ordersCount,
        totalSpent,
      },
      orders,
    });
  } catch (error) {
    next(error);
  }
};

// 3. Update Customer Info or Toggle Active (super_admin only)
export const updateCustomer = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { firstName, lastName, phone, address, city, isActive } = req.body;

    const customer = await User.findOne({ _id: id, role: 'customer' });
    if (!customer) {
      res.status(404).json({ success: false, message: 'Customer not found' });
      return;
    }

    if (phone && phone !== customer.phone) {
      const phoneTaken = await User.findOne({ phone, _id: { $ne: customer._id } });
      if (phoneTaken) {
        res.status(400).json({ success: false, message: 'Phone number already in use' });
        return;
      }
      customer.phone = phone;
    }

    if (firstName !== undefined) customer.firstName = firstName;
    if (lastName !== undefined) customer.lastName = lastName;
    if (address !== undefined) customer.address = address;
    if (city !== undefined) customer.city = city;
    if (typeof isActive === 'boolean') customer.isActive = isActive;

    await customer.save();

    res.status(200).json({
      success: true,
      message: 'Customer updated successfully',
      customer: {
        _id: customer._id,
        firstName: customer.firstName,
        lastName: customer.lastName,
        email: customer.email,
        phone: customer.phone,
        address: customer.address,
        city: customer.city,
        role: customer.role,
        isActive: customer.isActive,
        createdAt: customer.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};
