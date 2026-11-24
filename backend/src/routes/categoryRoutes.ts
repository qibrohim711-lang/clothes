import { Router } from 'express';
import {
  getCategories,
  getCategoryByIdOrSlug,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController';
import { protect } from '../middleware/authMiddleware';
import { authorizeRoles } from '../middleware/roleMiddleware';

const router = Router();

// Public routes
router.get('/', getCategories);
router.get('/:idOrSlug', getCategoryByIdOrSlug);

// Admin routes
router.post('/', protect, authorizeRoles('super_admin'), createCategory);
router.put('/:id', protect, authorizeRoles('super_admin'), updateCategory);
router.delete('/:id', protect, authorizeRoles('super_admin'), deleteCategory);

export default router;
