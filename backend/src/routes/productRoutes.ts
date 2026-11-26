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

// Admin / Warehouse routes
router.post('/', protect, authorizeRoles('super_admin', 'warehouse_manager'), createProduct);
router.put('/:id', protect, authorizeRoles('super_admin', 'warehouse_manager'), updateProduct);
router.delete('/:id', protect, authorizeRoles('super_admin'), deleteProduct);

export default router;
