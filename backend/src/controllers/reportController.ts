import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { Order } from '../models/Order';
import { Product } from '../models/Product';
import { User } from '../models/User';
import { Inventory } from '../models/Inventory';
import { Branch } from '../models/Branch';
import { Category } from '../models/Category';
import { AuthRequest } from '../middleware/authMiddleware';

/**
 * Helper to resolve branch scoping strictly:
 * - branch_admin is always forced to their assigned req.user.branchId
 * - super_admin can optionally pass ?branchId=...
 */
const resolveBranchMatch = (req: AuthRequest): mongoose.Types.ObjectId | null => {
  if (req.user?.role === 'branch_admin' && req.user.branchId) {
    return new mongoose.Types.ObjectId(req.user.branchId.toString());
  }
  const qBranch = req.query.branchId;
  if (qBranch && typeof qBranch === 'string' && mongoose.Types.ObjectId.isValid(qBranch)) {
    return new mongoose.Types.ObjectId(qBranch);
  }
  return null;
};

// 1. Overview KPIs + Low Stock Items
export const getOverviewReport = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const branchObjectId = resolveBranchMatch(req);

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const orderBaseMatch: any = {};
    if (branchObjectId) orderBaseMatch.branchId = branchObjectId;

    const nonCancelledMatch: any = {
      ...orderBaseMatch,
      orderStatus: { $nin: ['Cancelled', 'cancelled'] },
    };

    const invLowMatch: any = {
      $expr: { $lte: [{ $subtract: ['$stock', '$reservedStock'] }, 5] },
    };
    if (branchObjectId) invLowMatch.branchId = branchObjectId;

    const [
      totalProducts,
      totalOrders,
      todayOrders,
      totalCustomers,
      todayRevenueAgg,
      monthlyRevenueAgg,
      totalRevenueAgg,
      lowStockItemsRaw,
    ] = await Promise.all([
      Product.countDocuments({ isActive: true }),
      Order.countDocuments(orderBaseMatch),
      Order.countDocuments({ ...orderBaseMatch, createdAt: { $gte: startOfToday } }),
      User.countDocuments({ role: 'customer', isActive: true }),
      Order.aggregate([
        { $match: { ...nonCancelledMatch, createdAt: { $gte: startOfToday } } },
        { $group: { _id: null, total: { $sum: '$totalPrice' } } },
      ]),
      Order.aggregate([
        { $match: { ...nonCancelledMatch, createdAt: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: '$totalPrice' } } },
      ]),
      Order.aggregate([
        { $match: nonCancelledMatch },
        { $group: { _id: null, total: { $sum: '$totalPrice' }, discounts: { $sum: '$discount' } } },
      ]),
      Inventory.find(invLowMatch)
        .populate('productId', 'name sku brand images price')
        .populate('branchId', 'name address')
        .sort({ stock: 1 })
        .limit(50)
        .lean(),
    ]);

    const lowStockItems = lowStockItemsRaw.map((inv: any) => ({
      ...inv,
      availableStock: Math.max(0, inv.stock - inv.reservedStock),
    }));

    res.status(200).json({
      success: true,
      overview: {
        totalProducts,
        totalOrders,
        todayOrders,
        totalCustomers,
        todaySales: Math.round((todayRevenueAgg[0]?.total || 0) * 100) / 100,
        monthlySales: Math.round((monthlyRevenueAgg[0]?.total || 0) * 100) / 100,
        totalRevenue: Math.round((totalRevenueAgg[0]?.total || 0) * 100) / 100,
        totalDiscountsGiven: Math.round((totalRevenueAgg[0]?.discounts || 0) * 100) / 100,
        lowStockCount: lowStockItems.length,
        lowStockItems,
      },
    });
  } catch (error) {
    next(error);
  }
};

// 2. Daily Sales Breakdown (Last N days, default 30)
export const getDailySalesReport = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const days = Math.min(90, Math.max(7, Number(req.query.days) || 30));
    const branchObjectId = resolveBranchMatch(req);

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - (days - 1));
    startDate.setHours(0, 0, 0, 0);

    const matchStage: any = {
      createdAt: { $gte: startDate, $lte: endDate },
      orderStatus: { $nin: ['Cancelled', 'cancelled'] },
    };
    if (branchObjectId) matchStage.branchId = branchObjectId;

    const aggregated = await Order.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          orders: { $sum: 1 },
          revenue: { $sum: '$totalPrice' },
          discounts: { $sum: '$discount' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const aggMap = new Map<string, { orders: number; revenue: number; discounts: number }>();
    for (const row of aggregated) {
      aggMap.set(row._id, {
        orders: row.orders,
        revenue: Math.round(row.revenue * 100) / 100,
        discounts: Math.round(row.discounts * 100) / 100,
      });
    }

    const daily: Array<{ date: string; label: string; orders: number; revenue: number; discounts: number }> = [];
    for (let i = 0; i < days; i++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      const iso = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const data = aggMap.get(iso) || { orders: 0, revenue: 0, discounts: 0 };
      daily.push({
        date: iso,
        label,
        orders: data.orders,
        revenue: data.revenue,
        discounts: data.discounts,
      });
    }

    res.status(200).json({
      success: true,
      days,
      data: daily,
    });
  } catch (error) {
    next(error);
  }
};

// 3. Weekly Sales Breakdown (Last N weeks, default 12)
export const getWeeklySalesReport = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const weeks = Math.min(24, Math.max(4, Number(req.query.weeks) || 12));
    const branchObjectId = resolveBranchMatch(req);

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - weeks * 7);
    startDate.setHours(0, 0, 0, 0);

    const matchStage: any = {
      createdAt: { $gte: startDate, $lte: endDate },
      orderStatus: { $nin: ['Cancelled', 'cancelled'] },
    };
    if (branchObjectId) matchStage.branchId = branchObjectId;

    const aggregated = await Order.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: {
            year: { $isoWeekYear: '$createdAt' },
            week: { $isoWeek: '$createdAt' },
          },
          orders: { $sum: 1 },
          revenue: { $sum: '$totalPrice' },
          discounts: { $sum: '$discount' },
          minDate: { $min: '$createdAt' },
        },
      },
      { $sort: { '_id.year': 1, '_id.week': 1 } },
    ]);

    const data = aggregated.map((row) => ({
      week: `${row._id.year}-W${String(row._id.week).padStart(2, '0')}`,
      label: `W${row._id.week} (${new Date(row.minDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })})`,
      orders: row.orders,
      revenue: Math.round(row.revenue * 100) / 100,
      discounts: Math.round(row.discounts * 100) / 100,
    }));

    res.status(200).json({
      success: true,
      weeks,
      data,
    });
  } catch (error) {
    next(error);
  }
};

// 4. Monthly Sales Breakdown (Last 12 months)
export const getMonthlySalesReport = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const branchObjectId = resolveBranchMatch(req);
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth() - 11, 1);

    const matchStage: any = {
      createdAt: { $gte: startDate },
      orderStatus: { $nin: ['Cancelled', 'cancelled'] },
    };
    if (branchObjectId) matchStage.branchId = branchObjectId;

    const aggregated = await Order.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          orders: { $sum: 1 },
          revenue: { $sum: '$totalPrice' },
          discounts: { $sum: '$discount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const aggMap = new Map<string, { orders: number; revenue: number; discounts: number }>();
    for (const row of aggregated) {
      const key = `${row._id.year}-${String(row._id.month).padStart(2, '0')}`;
      aggMap.set(key, {
        orders: row.orders,
        revenue: Math.round(row.revenue * 100) / 100,
        discounts: Math.round(row.discounts * 100) / 100,
      });
    }

    const monthly: Array<{ month: string; label: string; orders: number; revenue: number; discounts: number }> = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      const data = aggMap.get(key) || { orders: 0, revenue: 0, discounts: 0 };
      monthly.push({
        month: key,
        label,
        orders: data.orders,
        revenue: data.revenue,
        discounts: data.discounts,
      });
    }

    res.status(200).json({
      success: true,
      data: monthly,
    });
  } catch (error) {
    next(error);
  }
};

// 5. Branch Comparison Report
export const getBranchComparisonReport = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const branchFilter: any = { isActive: true };
    if (req.user?.role === 'branch_admin' && req.user.branchId) {
      branchFilter._id = req.user.branchId;
    }

    const branches = await Branch.find(branchFilter).lean();
    const branchIds = branches.map((b) => b._id);

    const [orderStats, stockStats] = await Promise.all([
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
            ordersCount: { $sum: 1 },
            revenue: { $sum: '$totalPrice' },
            discounts: { $sum: '$discount' },
            deliveredCount: {
              $sum: {
                $cond: [{ $eq: ['$orderStatus', 'Delivered'] }, 1, 0],
              },
            },
          },
        },
      ]),
      Inventory.aggregate([
        { $match: { branchId: { $in: branchIds } } },
        {
          $group: {
            _id: '$branchId',
            totalStock: { $sum: '$stock' },
            reservedStock: { $sum: '$reservedStock' },
          },
        },
      ]),
    ]);

    const orderMap = new Map<string, any>();
    orderStats.forEach((s) => orderMap.set(s._id.toString(), s));

    const stockMap = new Map<string, any>();
    stockStats.forEach((s) => stockMap.set(s._id.toString(), s));

    const comparison = branches.map((b) => {
      const oStat = orderMap.get(b._id.toString()) || { ordersCount: 0, revenue: 0, discounts: 0, deliveredCount: 0 };
      const sStat = stockMap.get(b._id.toString()) || { totalStock: 0, reservedStock: 0 };
      const revenue = Math.round(oStat.revenue * 100) / 100;
      return {
        branchId: b._id,
        branchName: b.name,
        shortName: b.name.replace('STYLESTORE ', ''),
        ordersCount: oStat.ordersCount,
        deliveredCount: oStat.deliveredCount,
        revenue,
        discounts: Math.round(oStat.discounts * 100) / 100,
        avgOrderValue: oStat.ordersCount > 0 ? Math.round((revenue / oStat.ordersCount) * 100) / 100 : 0,
        totalStock: sStat.totalStock,
        reservedStock: sStat.reservedStock,
        availableStock: Math.max(0, sStat.totalStock - sStat.reservedStock),
      };
    });

    res.status(200).json({
      success: true,
      branches: comparison,
    });
  } catch (error) {
    next(error);
  }
};

// 6. Product Analytics (Top Selling, Least Selling, Category Breakdown, Revenue vs Discounts)
export const getProductAnalyticsReport = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const branchObjectId = resolveBranchMatch(req);

    const orderMatch: any = {
      orderStatus: { $nin: ['Cancelled', 'cancelled'] },
    };
    if (branchObjectId) orderMatch.branchId = branchObjectId;

    const [itemAgg, allProducts, allCategories, totalsAgg] = await Promise.all([
      Order.aggregate([
        { $match: orderMatch },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.productId',
            unitsSold: { $sum: '$items.quantity' },
            revenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } },
          },
        },
      ]),
      Product.find({ isActive: true }).populate('categoryId', 'name slug').lean(),
      Category.find({ isActive: true }).lean(),
      Order.aggregate([
        { $match: orderMatch },
        {
          $group: {
            _id: null,
            grossSubtotal: { $sum: '$subtotal' },
            totalDiscounts: { $sum: '$discount' },
            deliveryRevenue: { $sum: '$deliveryPrice' },
            netRevenue: { $sum: '$totalPrice' },
          },
        },
      ]),
    ]);

    const salesMap = new Map<string, { unitsSold: number; revenue: number }>();
    itemAgg.forEach((row) => {
      if (row._id) {
        salesMap.set(row._id.toString(), {
          unitsSold: row.unitsSold,
          revenue: Math.round(row.revenue * 100) / 100,
        });
      }
    });

    const productMetrics = allProducts.map((p: any) => {
      const stat = salesMap.get(p._id.toString()) || { unitsSold: 0, revenue: 0 };
      const categoryName =
        p.categoryId && typeof p.categoryId === 'object' ? p.categoryId.name : 'Uncategorized';
      const categoryId =
        p.categoryId && typeof p.categoryId === 'object' ? p.categoryId._id.toString() : String(p.categoryId);

      return {
        productId: p._id,
        name: p.name,
        sku: p.sku,
        brand: p.brand,
        price: p.discountPrice || p.price,
        categoryId,
        categoryName,
        image: p.images?.[0] || '',
        unitsSold: stat.unitsSold,
        revenue: stat.revenue,
      };
    });

    const topProducts = [...productMetrics]
      .sort((a, b) => b.unitsSold - a.unitsSold || b.revenue - a.revenue)
      .slice(0, 10);

    const leastProducts = [...productMetrics]
      .sort((a, b) => a.unitsSold - b.unitsSold || a.revenue - b.revenue)
      .slice(0, 10);

    // Group by category
    const catTotals = new Map<string, { categoryName: string; unitsSold: number; revenue: number; productCount: number }>();
    allCategories.forEach((c) => {
      catTotals.set(c._id.toString(), {
        categoryName: c.name,
        unitsSold: 0,
        revenue: 0,
        productCount: 0,
      });
    });

    productMetrics.forEach((pm) => {
      const existing = catTotals.get(pm.categoryId) || {
        categoryName: pm.categoryName,
        unitsSold: 0,
        revenue: 0,
        productCount: 0,
      };
      existing.unitsSold += pm.unitsSold;
      existing.revenue = Math.round((existing.revenue + pm.revenue) * 100) / 100;
      existing.productCount += 1;
      catTotals.set(pm.categoryId, existing);
    });

    const categoryBreakdown = Array.from(catTotals.values())
      .filter((c) => c.productCount > 0 || c.unitsSold > 0)
      .sort((a, b) => b.revenue - a.revenue);

    const revRow = totalsAgg[0] || {
      grossSubtotal: 0,
      totalDiscounts: 0,
      deliveryRevenue: 0,
      netRevenue: 0,
    };

    res.status(200).json({
      success: true,
      topProducts,
      leastProducts,
      categoryBreakdown,
      revenueSummary: {
        grossSubtotal: Math.round(revRow.grossSubtotal * 100) / 100,
        totalDiscounts: Math.round(revRow.totalDiscounts * 100) / 100,
        deliveryRevenue: Math.round(revRow.deliveryRevenue * 100) / 100,
        netRevenue: Math.round(revRow.netRevenue * 100) / 100,
      },
    });
  } catch (error) {
    next(error);
  }
};
