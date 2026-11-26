import { Router } from 'express';
import {
  getProducts,
  getProductByIdOrSlug,
  createProduct,
  updateProduct,
  deleteProduct,
  createProductReview,
} from '../controllers/productController';
import { protect } from '../middleware/authMiddleware';
import { authorizeRoles } from '../middleware/roleMiddleware';

const router = Router();

// Public routes
router.get('/', getProducts);
router.get('/:idOrSlug', getProductByIdOrSlug);

// Customer review route
router.post('/:id/reviews', protect, createProductReview);

// Admin routes (TZ 4: super_admin & branch_admin manage products; warehouse_manager restricted to inventory)
router.post('/', protect, authorizeRoles('super_admin', 'branch_admin'), createProduct);
router.put('/:id', protect, authorizeRoles('super_admin', 'branch_admin'), updateProduct);
router.delete('/:id', protect, authorizeRoles('super_admin', 'branch_admin'), deleteProduct);

export default router;
