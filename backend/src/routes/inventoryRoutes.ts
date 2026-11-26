import { Router } from 'express';
import {
  getInventory,
  stockIn,
  stockOut,
  getInventoryLogs,
  stockMovementSchema,
} from '../controllers/inventoryController';
import { protect } from '../middleware/authMiddleware';
import { authorizeRoles } from '../middleware/roleMiddleware';
import { validateRequest } from '../middleware/validateMiddleware';

const router = Router();

const authorizedStaff = authorizeRoles('super_admin', 'branch_admin', 'warehouse_manager');

router.get('/', protect, authorizedStaff, getInventory);
router.post('/stock-in', protect, authorizedStaff, validateRequest(stockMovementSchema), stockIn);
router.post('/stock-out', protect, authorizedStaff, validateRequest(stockMovementSchema), stockOut);
router.get('/logs', protect, authorizedStaff, getInventoryLogs);

export default router;
