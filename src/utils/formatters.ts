import { Product } from '../types';
import { mockCategories } from '../data/mockData';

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

export const getCategoryName = (categoryId: string): string => {
  const cat = mockCategories.find((c) => c._id === categoryId || c.slug === categoryId);
  return cat ? cat.name : 'Atelier';
};

/**
 * Total stock across all branches and variants
 */
export const getProductTotalStock = (product: Product): number => {
  return product.branchStock.reduce((sum, item) => sum + item.stock, 0);
};

/**
 * Returns available stock for a specific color and size.
 * If branchId is specified, returns stock at that branch; otherwise sums across all branches.
 */
export const getVariantStock = (
  product: Product,
  color: string,
  size: string,
  branchId?: string
): number => {
  if (branchId) {
    const match = product.branchStock.find(
      (b) => b.branchId === branchId && b.color === color && b.size === size
    );
    return match ? match.stock : 0;
  }

  return product.branchStock
    .filter((b) => b.color === color && b.size === size)
    .reduce((sum, b) => sum + b.stock, 0);
};

/**
 * Returns unique color options with hex codes and whether that color has any stock anywhere.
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

  product.branchStock.forEach((bs) => {
    const entry = map.get(bs.color);
    if (entry) {
      entry.totalStock += bs.stock;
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
 * Returns unique sizes for a product, optionally filtered by a selected color.
 */
export const getAvailableSizesForColor = (
  product: Product,
  selectedColor?: string
): { size: string; inStock: boolean; stock: number }[] => {
  const uniqueSizes = Array.from(new Set(product.variants.map((v) => v.size)));

  return uniqueSizes.map((size) => {
    let stock = 0;
    if (selectedColor) {
      stock = product.branchStock
        .filter((b) => b.color === selectedColor && b.size === size)
        .reduce((sum, b) => sum + b.stock, 0);
    } else {
      stock = product.branchStock
        .filter((b) => b.size === size)
        .reduce((sum, b) => sum + b.stock, 0);
    }

    return {
      size,
      inStock: stock > 0,
      stock,
    };
  });
};
