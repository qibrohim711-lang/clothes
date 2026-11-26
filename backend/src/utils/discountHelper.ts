import { Discount, IDiscount } from '../models/Discount';

/**
 * Fetch all currently active Discount campaigns where:
 * isActive === true AND startDate <= now <= endDate (TZ 10.5 Automation Rule)
 */
export const getActiveDiscounts = async (branchId?: string | null): Promise<IDiscount[]> => {
  const now = new Date();
  const query: any = {
    isActive: true,
    startDate: { $lte: now },
    endDate: { $gte: now },
  };

  if (branchId) {
    query.$or = [{ branchId: null }, { branchId: { $exists: false } }, { branchId }];
  }

  return Discount.find(query).lean() as unknown as Promise<IDiscount[]>;
};

export interface EffectivePriceResult {
  originalPrice: number;
  effectivePrice: number;
  discountAmount: number;
  appliedDiscountTitle: string | null;
  hasDiscount: boolean;
}

/**
 * Computes effective selling price for a product considering:
 * 1) Static product.discountPrice
 * 2) Active automated Discount campaigns matching productIds, categoryIds, or global (empty arrays)
 * Returns the lowest (most favorable for customer) valid price >= 0.
 */
export const calculateEffectiveProductPrice = (
  product: {
    _id: any;
    categoryId: any;
    price: number;
    discountPrice?: number | null;
  },
  activeDiscounts: IDiscount[]
): EffectivePriceResult => {
  const originalPrice = Number(product.price) || 0;
  let bestPrice = originalPrice;
  let appliedDiscountTitle: string | null = null;

  // Consider explicit product discountPrice if valid
  if (
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice > 0 &&
    product.discountPrice < originalPrice
  ) {
    bestPrice = Number(product.discountPrice);
    appliedDiscountTitle = 'Seasonal Markdown';
  }

  const productIdStr = product._id?.toString();
  const categoryIdStr =
    product.categoryId && typeof product.categoryId === 'object'
      ? product.categoryId._id?.toString()
      : product.categoryId?.toString();

  for (const disc of activeDiscounts) {
    const prodMatch =
      disc.productIds &&
      disc.productIds.length > 0 &&
      disc.productIds.some((id) => id.toString() === productIdStr);

    const catMatch =
      disc.categoryIds &&
      disc.categoryIds.length > 0 &&
      disc.categoryIds.some((id) => id.toString() === categoryIdStr);

    const isStorewide =
      (!disc.productIds || disc.productIds.length === 0) &&
      (!disc.categoryIds || disc.categoryIds.length === 0);

    if (prodMatch || catMatch || isStorewide) {
      let candidatePrice = originalPrice;
      if (disc.type === 'percentage') {
        const pct = Math.min(95, Math.max(0, Number(disc.value)));
        candidatePrice = Math.round(originalPrice * (1 - pct / 100) * 100) / 100;
      } else if (disc.type === 'fixed') {
        candidatePrice = Math.max(0, Math.round((originalPrice - Number(disc.value)) * 100) / 100);
      }

      if (candidatePrice < bestPrice) {
        bestPrice = candidatePrice;
        appliedDiscountTitle = disc.title;
      }
    }
  }

  const discountAmount = Math.max(0, Math.round((originalPrice - bestPrice) * 100) / 100);

  return {
    originalPrice,
    effectivePrice: bestPrice,
    discountAmount,
    appliedDiscountTitle,
    hasDiscount: bestPrice < originalPrice,
  };
};
