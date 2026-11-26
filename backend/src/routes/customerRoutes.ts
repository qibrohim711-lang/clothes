import { Router } from 'express';
import {
  getCustomers,
  getCustomerById,
  updateCustomer,
} from '../controllers/customerController';
import { protect } from '../middleware/authMiddleware';
import { authorizeRoles } from '../middleware/roleMiddleware';

const router = Router();

router.get('/', protect, authorizeRoles('super_admin', 'branch_admin'), getCustomers);
router.get('/:id', protect, authorizeRoles('super_admin', 'branch_admin'), getCustomerById);
router.put('/:id', protect, authorizeRoles('super_admin'), updateCustomer);

export default router;
