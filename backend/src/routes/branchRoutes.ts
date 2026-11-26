import { Router } from 'express';
import { z } from 'zod';
import {
  getBranches,
  getBranchManagers,
  getBranchById,
  createBranch,
  updateBranch,
  deleteBranch,
} from '../controllers/branchController';
import { protect } from '../middleware/authMiddleware';
import { authorizeRoles } from '../middleware/roleMiddleware';
import { validateObjectId } from '../middleware/validateObjectId';
import { validateRequest } from '../middleware/validateMiddleware';

const branchCreateSchema = z.object({
  name: z.string().min(2, 'Branch name is required'),
  address: z.string().min(3, 'Branch address is required'),
  phone: z.string().min(7, 'Valid branch phone is required'),
  workingHours: z.string().optional(),
  managerId: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
});

const router = Router();

router.get('/staff/managers', protect, authorizeRoles('super_admin'), getBranchManagers);

router.get('/', getBranches);
router.get('/:id', validateObjectId('id'), getBranchById);

router.post('/', protect, authorizeRoles('super_admin'), validateRequest(branchCreateSchema), createBranch);
router.put('/:id', protect, authorizeRoles('super_admin'), validateObjectId('id'), updateBranch);
router.delete('/:id', protect, authorizeRoles('super_admin'), validateObjectId('id'), deleteBranch);

export default router;
