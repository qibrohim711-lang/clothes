import { Router } from 'express';
import {
  getDiscounts,
  createDiscount,
  updateDiscount,
  deleteDiscount,
  discountSchema,
} from '../controllers/discountController';
import { protect } from '../middleware/authMiddleware';
import { authorizeRoles } from '../middleware/roleMiddleware';
import { validateRequest } from '../middleware/validateMiddleware';
import { validateObjectId } from '../middleware/validateObjectId';

const router = Router();

router.get('/', protect, authorizeRoles('super_admin', 'branch_admin'), getDiscounts);
router.post('/', protect, authorizeRoles('super_admin', 'branch_admin'), validateRequest(discountSchema), createDiscount);
router.put('/:id', protect, authorizeRoles('super_admin', 'branch_admin'), validateObjectId('id'), updateDiscount);
router.delete('/:id', protect, authorizeRoles('super_admin', 'branch_admin'), validateObjectId('id'), deleteDiscount);

export default router;
