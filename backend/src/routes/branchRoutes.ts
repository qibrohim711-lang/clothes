import { Router } from 'express';
import {
  getBranches,
  getBranchById,
  createBranch,
  updateBranch,
} from '../controllers/branchController';
import { protect } from '../middleware/authMiddleware';
import { authorizeRoles } from '../middleware/roleMiddleware';

const router = Router();

// Public routes
router.get('/', getBranches);
router.get('/:id', getBranchById);

// Admin routes
router.post('/', protect, authorizeRoles('super_admin'), createBranch);
router.put('/:id', protect, authorizeRoles('super_admin', 'branch_admin'), updateBranch);

export default router;
