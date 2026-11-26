import { Router } from 'express';
import { z } from 'zod';
import {
  getCategories,
  getCategoryByIdOrSlug,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController';
import { protect } from '../middleware/authMiddleware';
import { authorizeRoles } from '../middleware/roleMiddleware';
import { validateObjectId } from '../middleware/validateObjectId';
import { validateRequest } from '../middleware/validateMiddleware';

const categoryCreateSchema = z.object({
  name: z.string().min(2, 'Category name is required'),
  slug: z.string().optional(),
  image: z.string().min(1, 'Category image is required'),
  isActive: z.boolean().optional(),
});

const router = Router();

router.get('/', getCategories);
router.get('/:idOrSlug', getCategoryByIdOrSlug);

router.post('/', protect, authorizeRoles('super_admin'), validateRequest(categoryCreateSchema), createCategory);
router.put('/:id', protect, authorizeRoles('super_admin'), validateObjectId('id'), updateCategory);
router.delete('/:id', protect, authorizeRoles('super_admin'), validateObjectId('id'), deleteCategory);

export default router;
