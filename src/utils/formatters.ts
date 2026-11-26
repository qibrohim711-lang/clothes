import { Product, Category } from '../types';

export const formatCurrency = (amount: number, currency: string = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

export const calculateDiscountPercentage = (
  originalPrice: number,
  discountPrice?: number
): number => {
  if (!discountPrice || discountPrice >= originalPrice) return 0;
  return Math.round(((originalPrice - discountPrice) / originalPrice) * 100);
};

export const calculateSavings = (
  originalPrice: number,
  discountPrice?: number
): number => {
  if (!discountPrice || discountPrice >= originalPrice) return 0;
  return Math.round((originalPrice - discountPrice) * 100) / 100;
};

export const formatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  } catch {
    return dateString;
  }
};

export const getCategoryName = (
  categoryOrId: string | { _id?: string; name?: string; slug?: string } | undefined | null,
  categories?: Category[]
): string => {
  if (!categoryOrId) return 'Collection';
  if (typeof categoryOrId === 'object' && categoryOrId.name) {
    return categoryOrId.name;
  }
  const strId = typeof categoryOrId === 'object' ? categoryOrId._id || categoryOrId.slug || '' : categoryOrId;
  if (categories && categories.length > 0) {
    const match = categories.find((c) => c._id === strId || c.slug === strId);
    if (match) return match.name;
  }
  return 'Collection';
};

export const getCategoryIdString = (
  categoryOrId: string | { _id?: string; slug?: string } | undefined | null
): string => {
  if (!categoryOrId) return '';
  if (typeof categoryOrId === 'object') return categoryOrId._id || '';
  return categoryOrId;
};

const getBranchIdString = (branchIdOrObj: unknown): string => {
  if (!branchIdOrObj) return '';
  if (typeof branchIdOrObj === 'object' && branchIdOrObj !== null && '_id' in branchIdOrObj) {
    return String((branchIdOrObj as { _id: string })._id);
  }
  return String(branchIdOrObj);
};

/**
 * Total available (unreserved) stock across all branches and variants
 */
export const getProductTotalStock = (product: Product): number => {
  if (!product.branchStock || product.branchStock.length === 0) {
    return product.availableStock ?? product.totalStock ?? 0;
  }
  return product.branchStock.reduce((sum, item) => {
    const reserved = (item as unknown as { reservedStock?: number }).reservedStock || 0;
    return sum + Math.max(0, item.stock - reserved);
  }, 0);
};

/**
 * Returns available stock (stock - reservedStock) for a specific color and size.
 */
export const getVariantStock = (
  product: Product,
  color: string,
  size: string,
  branchId?: string
): number => {
  if (!product.branchStock) return 0;

  if (branchId) {
    const match = product.branchStock.find(
      (b) => getBranchIdString(b.branchId) === branchId && b.color === color && b.size === size
    );
    if (!match) return 0;
    const reserved = (match as unknown as { reservedStock?: number }).reservedStock || 0;
    return Math.max(0, match.stock - reserved);
  }

  return product.branchStock
    .filter((b) => b.color === color && b.size === size)
    .reduce((sum, b) => {
      const reserved = (b as unknown as { reservedStock?: number }).reservedStock || 0;
      return sum + Math.max(0, b.stock - reserved);
    }, 0);
};

/**
 * Returns unique color options with hex codes and whether that color has any available stock.
 */
export const getAvailableColors = (
  product: Product
): { color: string; colorHex: string; inStock: boolean; totalStock: number }[] => {
  const map = new Map<string, { colorHex: string; totalStock: number }>();

  product.variants.forEach((v) => {
    if (!map.has(v.color)) {
      map.set(v.color, { colorHex: v.colorHex, totalStock: 0 });
    }
  });

  (product.branchStock || []).forEach((bs) => {
    const entry = map.get(bs.color);
    if (entry) {
      const reserved = (bs as unknown as { reservedStock?: number }).reservedStock || 0;
      entry.totalStock += Math.max(0, bs.stock - reserved);
    }
  });

  return Array.from(map.entries()).map(([color, data]) => ({
    color,
    colorHex: data.colorHex,
    inStock: data.totalStock > 0,
    totalStock: data.totalStock,
  }));
};

/**
 * Returns unique sizes available for a given color with available stock counts.
 */
export const getAvailableSizesForColor = (
  product: Product,
  color: string
): { size: string; stock: number; inStock: boolean }[] => {
  const sizesForColor = product.variants
    .filter((v) => v.color === color)
    .map((v) => v.size);

  const uniqueSizes = Array.from(new Set(sizesForColor));

  return uniqueSizes.map((size) => {
    const stock = getVariantStock(product, color, size);
    return {
      size,
      stock,
      inStock: stock > 0,
    };
  });
};
