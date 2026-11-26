import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { Product } from '../models/Product';
import { Category } from '../models/Category';
import { Inventory } from '../models/Inventory';
import { Order } from '../models/Order';
import { Review } from '../models/Review';
import { AuthRequest } from '../middleware/authMiddleware';
import { getActiveDiscounts, calculateEffectiveProductPrice } from '../utils/discountHelper';

export const getProducts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const {
      search,
      category,
      gender,
      season,
      brand,
      color,
      size,
      minPrice,
      maxPrice,
      discountOnly,
      inStock,
      branchId,
      includeInactive,
      sort,
      page = 1,
      limit = 12,
      isNewArrival,
      isBestSeller,
    } = req.query;

    const query: any = { isActive: true };

    // Only allow includeInactive=true for authenticated staff
    if (String(includeInactive) === 'true' && req.headers.authorization?.startsWith('Bearer ')) {
      try {
        const token = req.headers.authorization.split(' ')[1];
        const decoded = jwt.verify(
          token,
          process.env.JWT_SECRET || 'stylestore_jwt_secret_key_2026'
        ) as { role?: string };
        if (decoded.role && decoded.role !== 'customer') {
          delete query.isActive;
        }
      } catch {
        // Keep isActive: true if token invalid
      }
    }

    // Search filter
    if (search && typeof search === 'string' && search.trim() !== '') {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { name: searchRegex },
        { brand: searchRegex },
        { description: searchRegex },
        { sku: searchRegex },
      ];
    }

    // Category filter (support category ObjectId or slug)
    if (category && typeof category === 'string' && category.trim() !== '') {
      if (mongoose.Types.ObjectId.isValid(category)) {
        query.categoryId = new mongoose.Types.ObjectId(category);
      } else {
        const foundCategory = await Category.findOne({ slug: category });
        if (foundCategory) {
          query.categoryId = foundCategory._id;
        } else {
          query.categoryId = new mongoose.Types.ObjectId();
        }
      }
    }

    // Gender filter
    if (gender && typeof gender === 'string') {
      const genders = gender.split(',').map((g) => g.trim());
      query.gender = { $in: genders };
    }

    // Season filter
    if (season && typeof season === 'string') {
      const seasons = season.split(',').map((s) => s.trim());
      query.season = { $in: seasons };
    }

    // Brand filter
    if (brand && typeof brand === 'string') {
      const brands = brand.split(',').map((b) => b.trim());
      query.brand = { $in: brands };
    }

    // Variant Color filter
    if (color && typeof color === 'string') {
      const colors = color.split(',').map((c) => new RegExp(c.trim(), 'i'));
      query['variants.color'] = { $in: colors };
    }

    // Variant Size filter
    if (size && typeof size === 'string') {
      const sizes = size.split(',').map((s) => s.trim());
      query['variants.size'] = { $in: sizes };
    }

    // Price range filter
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Flags
    if (isNewArrival === 'true') {
      query.isNewArrival = true;
    }
    if (isBestSeller === 'true') {
      query.isBestSeller = true;
    }

    // Sorting options
    let sortOptions: any = { createdAt: -1 };
    if (sort === 'price_asc') {
      sortOptions = { price: 1 };
    } else if (sort === 'price_desc') {
      sortOptions = { price: -1 };
    } else if (sort === 'newest') {
      sortOptions = { createdAt: -1 };
    } else if (sort === 'popular' || sort === 'best_selling') {
      sortOptions = { isBestSeller: -1, reviewCount: -1 };
    } else if (sort === 'rating') {
      sortOptions = { rating: -1 };
    }

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.max(1, Math.min(200, Number(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [products, total, activeDiscounts] = await Promise.all([
      Product.find(query)
        .populate('categoryId', 'name slug image')
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Product.countDocuments(query),
      getActiveDiscounts(typeof branchId === 'string' ? branchId : null),
    ]);

    // Attach inventory stock per product
    const productIds = products.map((p) => p._id);
    const invFilter: any = { productId: { $in: productIds } };
    if (branchId && typeof branchId === 'string' && mongoose.Types.ObjectId.isValid(branchId)) {
      invFilter.branchId = new mongoose.Types.ObjectId(branchId);
    }
    const inventories = await Inventory.find(invFilter).lean();

    const inventoryMap: Record<string, { totalStock: number; availableStock: number; branchStock: any[] }> = {};
    inventories.forEach((inv) => {
      const pid = inv.productId.toString();
      if (!inventoryMap[pid]) {
        inventoryMap[pid] = { totalStock: 0, availableStock: 0, branchStock: [] };
      }
      inventoryMap[pid].totalStock += inv.stock;
      inventoryMap[pid].availableStock += Math.max(0, inv.stock - inv.reservedStock);
      inventoryMap[pid].branchStock.push({
        branchId: inv.branchId,
        color: inv.color,
        size: inv.size,
        stock: inv.stock,
        reservedStock: inv.reservedStock,
      });
    });

    let enrichedProducts = products.map((product) => {
      const invData = inventoryMap[product._id.toString()] || { totalStock: 0, availableStock: 0, branchStock: [] };
      const priceCalc = calculateEffectiveProductPrice(product, activeDiscounts);

      return {
        ...product,
        discountPrice: priceCalc.hasDiscount ? priceCalc.effectivePrice : undefined,
        activeDiscountTitle: priceCalc.appliedDiscountTitle,
        totalStock: invData.totalStock,
        availableStock: invData.availableStock,
        branchStock: invData.branchStock,
        inStock: invData.availableStock > 0,
      };
    });

    if (String(discountOnly) === 'true') {
      enrichedProducts = enrichedProducts.filter((p) => p.discountPrice && p.discountPrice < p.price);
    }

    if (String(inStock) === 'true') {
      enrichedProducts = enrichedProducts.filter((p) => p.inStock);
    }

    res.status(200).json({
      success: true,
      count: enrichedProducts.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      products: enrichedProducts,
    });
  } catch (error) {
    next(error);
  }
};

export const getProductByIdOrSlug = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { idOrSlug } = req.params;

    let productQuery: any = { isActive: true };
    if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
      productQuery = { $or: [{ _id: idOrSlug }, { slug: idOrSlug }], isActive: true };
    } else {
      productQuery = { slug: idOrSlug, isActive: true };
    }

    const [product, activeDiscounts] = await Promise.all([
      Product.findOne(productQuery).populate('categoryId', 'name slug image').lean(),
      getActiveDiscounts(),
    ]);

    if (!product) {
      res.status(404).json({
        success: false,
        message: 'Product not found',
      });
      return;
    }

    const [inventory, reviews, similarProductsRaw] = await Promise.all([
      Inventory.find({ productId: product._id }).populate('branchId', 'name address phone workingHours').lean(),
      Review.find({ productId: product._id })
        .populate('customerId', 'firstName lastName')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      Product.find({
        categoryId: (product.categoryId as any)?._id || product.categoryId,
        _id: { $ne: product._id },
        isActive: true,
      })
        .limit(4)
        .lean(),
    ]);

    const priceCalc = calculateEffectiveProductPrice(product, activeDiscounts);
    const totalStock = inventory.reduce((acc, curr) => acc + curr.stock, 0);

    const similarProducts = similarProductsRaw.map((sp) => {
      const spPrice = calculateEffectiveProductPrice(sp, activeDiscounts);
      return {
        ...sp,
        discountPrice: spPrice.hasDiscount ? spPrice.effectivePrice : undefined,
      };
    });

    res.status(200).json({
      success: true,
      product: {
        ...product,
        discountPrice: priceCalc.hasDiscount ? priceCalc.effectivePrice : undefined,
        activeDiscountTitle: priceCalc.appliedDiscountTitle,
        totalStock,
        inStock: totalStock > 0,
        branchStock: inventory.map((inv) => ({
          branch: inv.branchId,
          branchId: (inv.branchId as any)?._id || inv.branchId,
          color: inv.color,
          size: inv.size,
          stock: inv.stock,
          reservedStock: inv.reservedStock,
        })),
        reviews,
      },
      similarProducts,
    });
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const {
      name,
      slug,
      description,
      sku,
      brand,
      categoryId,
      gender,
      season,
      price,
      discountPrice,
      images,
      variants,
      isNewArrival,
      isBestSeller,
      isActive,
      initialStock,
    } = req.body;

    const autoSlug =
      slug ||
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '') +
        '-' +
        Date.now();

    const autoSku = sku || `SKU-${Date.now()}`;

    const newProduct = await Product.create({
      name,
      slug: autoSlug,
      description,
      sku: autoSku,
      brand,
      categoryId,
      gender,
      season,
      price,
      discountPrice: discountPrice || null,
      images: images || [],
      variants: variants || [],
      isNewArrival: Boolean(isNewArrival),
      isBestSeller: Boolean(isBestSeller),
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    if (Array.isArray(initialStock) && initialStock.length > 0) {
      const inventoryDocs = initialStock.map((item) => ({
        productId: newProduct._id,
        branchId: item.branchId,
        color: item.color,
        size: item.size,
        stock: item.stock || 0,
        reservedStock: 0,
      }));
      await Inventory.insertMany(inventoryDocs);
    }

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product: newProduct,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const updated = await Product.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });

    if (!updated) {
      res.status(404).json({ success: false, message: 'Product not found' });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      product: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const isHard = req.query.hard === 'true';

    if (isHard) {
      if (req.user?.role !== 'super_admin') {
        res.status(403).json({
          success: false,
          message: 'Forbidden: Only super_admin can permanently delete products',
        });
        return;
      }

      // Check historical order reference
      const orderRef = await Order.exists({ 'items.productId': id });
      if (orderRef) {
        res.status(400).json({
          success: false,
          message: 'Cannot hard-delete this product because it is referenced in historical orders. Use Deactivate instead.',
        });
        return;
      }

      const deleted = await Product.findByIdAndDelete(id);
      if (!deleted) {
        res.status(404).json({ success: false, message: 'Product not found' });
        return;
      }

      await Inventory.deleteMany({ productId: id });
      res.status(200).json({
        success: true,
        message: 'Product permanently deleted',
      });
      return;
    }

    // Soft delete / toggle
    const product = await Product.findByIdAndUpdate(id, { isActive: false }, { new: true });

    if (!product) {
      res.status(404).json({ success: false, message: 'Product not found' });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Product deactivated successfully',
      product,
    });
  } catch (error) {
    next(error);
  }
};

export const createProductReview = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { id } = req.params;
    const { rating, comment } = req.body;

    const numRating = Number(rating);
    if (!numRating || numRating < 1 || numRating > 5) {
      res.status(400).json({ success: false, message: 'Rating must be between 1 and 5 stars' });
      return;
    }

    if (!comment || typeof comment !== 'string' || comment.trim() === '') {
      res.status(400).json({ success: false, message: 'Review comment cannot be empty' });
      return;
    }

    let product = null;
    if (mongoose.Types.ObjectId.isValid(id)) {
      product = await Product.findById(id);
    }
    if (!product) {
      product = await Product.findOne({ slug: id });
    }

    if (!product) {
      res.status(404).json({ success: false, message: 'Product not found' });
      return;
    }

    let review = await Review.findOne({ customerId: req.user._id, productId: product._id });
    if (review) {
      review.rating = numRating;
      review.comment = comment.trim();
      await review.save();
    } else {
      review = await Review.create({
        customerId: req.user._id,
        productId: product._id,
        rating: numRating,
        comment: comment.trim(),
      });
    }

    const allReviews = await Review.find({ productId: product._id });
    const totalRating = allReviews.reduce((sum, r) => sum + r.rating, 0);
    const avgRating = totalRating / allReviews.length;

    product.rating = Number(avgRating.toFixed(1));
    product.reviewCount = allReviews.length;
    await product.save();

    await review.populate('customerId', 'firstName lastName');

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      review,
      productRating: product.rating,
      productReviewCount: product.reviewCount,
    });
  } catch (error) {
    next(error);
  }
};
