// User and Authentication Types
export type UserRole = 'customer' | 'super_admin' | 'branch_admin' | 'warehouse_manager';

export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: UserRole;
  branchId?: string | null;
  isActive: boolean;
  createdAt?: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  user: User;
  accessToken: string;
  refreshToken: string;
}

// Strict TypeScript Database Models for STYLESTORE

export type GenderType = 'Men' | 'Women' | 'Kids' | 'Unisex';
export type SeasonType = 'Spring' | 'Summer' | 'Autumn' | 'Winter' | 'All-Season';

export interface Category {
  _id: string;
  name: string;
  slug: string;
  image: string;
  isActive: boolean;
}

export interface Branch {
  _id: string;
  name: string;
  address: string;
  phone: string;
  workingHours: string;
  isActive: boolean;
}

export interface Variant {
  color: string;
  colorHex: string;
  size: string;
  sku: string;
}

export interface BranchStock {
  branchId: string;
  color: string;
  size: string;
  stock: number;
}

export interface Review {
  _id: string;
  id?: string;
  author: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  fitFeedback?: 'Runs Small' | 'True to Size' | 'Runs Large';
}

export interface UserReviewSubmission {
  author: string;
  rating: number;
  title: string;
  comment: string;
  fitFeedback?: 'Runs Small' | 'True to Size' | 'Runs Large';
}

export interface Product {
  _id: string;
  id?: string; // helper
  name: string;
  title?: string; // backwards compatibility alias for name
  slug: string;
  description: string;
  sku: string;
  brand: string;
  categoryId: string;
  category?: Category; // populated or helper
  gender: GenderType;
  season: SeasonType;
  price: number;
  discountPrice?: number;
  images: string[];
  variants: Variant[];
  branchStock: BranchStock[];
  rating: number;
  reviewCount: number;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isActive: boolean;
  reviews?: Review[];
}

export interface CartItem {
  id: string; // composite key: `${productId}_${color}_${size}`
  productId: string;
  name: string;
  title?: string;
  slug: string;
  image: string;
  price: number;
  discountPrice?: number;
  originalPrice?: number;
  color: string;
  colorHex: string;
  size: string;
  quantity: number;
  maxStock: number;
  sku: string;
}

export interface CartSummary {
  subtotal: number;
  discount: number;
  shipping: number;
  estimatedTax: number;
  total: number;
  freeShippingThreshold: number;
  amountNeededForFreeShipping: number;
  hasFreeShipping: boolean;
  appliedPromo?: PromoCode;
}

export interface PromoCode {
  code: string;
  discountPercentage: number;
  discountAmount?: number;
  description: string;
  minSpend?: number;
}

export type SortOption =
  | 'price-asc'
  | 'price-desc'
  | 'newest'
  | 'best-selling'
  | 'highest-rated'
  | 'featured';

export interface FilterState {
  searchQuery: string;
  category: string;
  gender: string;
  season: string;
  brand: string;
  minPrice: number;
  maxPrice: number;
  sizes: string[];
  colors: string[];
  onSaleOnly: boolean;
  inStockOnly: boolean;
  sortBy: SortOption;
}
