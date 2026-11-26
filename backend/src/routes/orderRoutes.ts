import { Router } from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  updateOrderStatus,
  getAllOrders,
  createOrderSchema,
  updateStatusSchema,
} from '../controllers/orderController';
import { protect } from '../middleware/authMiddleware';
import { authorizeRoles } from '../middleware/roleMiddleware';
import { validateRequest } from '../middleware/validateMiddleware';

const router = Router();

// Customer routes
router.post('/', protect, validateRequest(createOrderSchema), createOrder);
router.get('/my', protect, getMyOrders);

// Admin-only list
router.get('/', protect, authorizeRoles('super_admin', 'branch_admin'), getAllOrders);

// Specific order details (ownership verified inside controller for customers)
router.get('/:id', protect, getOrderById);

// Order cancellation (customers for Pending/Confirmed, admins for non-delivered)
router.patch('/:id/cancel', protect, cancelOrder);

// Status updates (super_admin & branch_admin)
router.patch(
  '/:id/status',
  protect,
  authorizeRoles('super_admin', 'branch_admin'),
  validateRequest(updateStatusSchema),
  updateOrderStatus
);

export default router;
