import { Router } from 'express';
import { z } from 'zod';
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
import { validateObjectId } from '../middleware/validateObjectId';
import { validateRequest } from '../middleware/validateMiddleware';

const productCreateSchema = z.object({
  name: z.string().min(2, 'Product name is required'),
  slug: z.string().optional(),
  description: z.string().min(3, 'Description is required'),
  sku: z.string().optional(),
  brand: z.string().min(1, 'Brand is required'),
  categoryId: z.string().min(1, 'Category ID is required'),
  gender: z.enum(['Men', 'Women', 'Kids', 'Unisex']),
  season: z.enum(['Spring', 'Summer', 'Autumn', 'Winter', 'All-Season']),
  price: z.number().min(0, 'Price must be non-negative'),
  discountPrice: z.number().min(0).nullable().optional(),
  images: z.array(z.string()).min(1, 'At least one image URL is required'),
  variants: z.array(z.any()).optional(),
  isNewArrival: z.boolean().optional(),
  isBestSeller: z.boolean().optional(),
  isActive: z.boolean().optional(),
  initialStock: z.array(z.any()).optional(),
});

const router = Router();

router.get('/', getProducts);
router.get('/:idOrSlug', getProductByIdOrSlug);

router.post('/:id/reviews', protect, createProductReview);

router.post(
  '/',
  protect,
  authorizeRoles('super_admin', 'branch_admin'),
  validateRequest(productCreateSchema),
  createProduct
);
router.put('/:id', protect, authorizeRoles('super_admin', 'branch_admin'), validateObjectId('id'), updateProduct);
router.delete('/:id', protect, authorizeRoles('super_admin', 'branch_admin'), validateObjectId('id'), deleteProduct);

export default router;
