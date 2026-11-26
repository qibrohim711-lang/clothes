import { Router } from 'express';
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

const router = Router();

// Admin helper route (must come before /:id)
router.get('/staff/managers', protect, authorizeRoles('super_admin'), getBranchManagers);

// Public routes
router.get('/', getBranches);
router.get('/:id', getBranchById);

// Super Admin routes (TZ 3.6 & 4)
router.post('/', protect, authorizeRoles('super_admin'), createBranch);
router.put('/:id', protect, authorizeRoles('super_admin'), updateBranch);
router.delete('/:id', protect, authorizeRoles('super_admin'), deleteBranch);

export default router;
