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
import { validateObjectId } from '../middleware/validateObjectId';

const router = Router();

router.post('/', protect, validateRequest(createOrderSchema), createOrder);
router.get('/my', protect, getMyOrders);

router.get('/', protect, authorizeRoles('super_admin', 'branch_admin'), getAllOrders);

router.get('/:id', protect, getOrderById);
router.patch('/:id/cancel', protect, validateObjectId('id'), cancelOrder);

router.patch(
  '/:id/status',
  protect,
  authorizeRoles('super_admin', 'branch_admin'),
  validateObjectId('id'),
  validateRequest(updateStatusSchema),
  updateOrderStatus
);

export default router;
