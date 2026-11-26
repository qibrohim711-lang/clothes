import { Router } from 'express';
import {
  getOverviewReport,
  getDailySalesReport,
  getWeeklySalesReport,
  getMonthlySalesReport,
  getBranchComparisonReport,
  getProductAnalyticsReport,
} from '../controllers/reportController';
import { protect } from '../middleware/authMiddleware';
import { authorizeRoles } from '../middleware/roleMiddleware';

const router = Router();

// Strictly super_admin and branch_admin (warehouse_manager and customer receive 403 Forbidden)
const adminOnly = authorizeRoles('super_admin', 'branch_admin');

router.get('/overview', protect, adminOnly, getOverviewReport);
router.get('/daily', protect, adminOnly, getDailySalesReport);
router.get('/weekly', protect, adminOnly, getWeeklySalesReport);
router.get('/monthly', protect, adminOnly, getMonthlySalesReport);
router.get('/branches', protect, adminOnly, getBranchComparisonReport);
router.get('/products', protect, adminOnly, getProductAnalyticsReport);

export default router;
