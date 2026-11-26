// User and Authentication Types
export type UserRole = 'customer' | 'super_admin' | 'branch_admin' | 'warehouse_manager';

export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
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

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled'
  | 'new'
  | 'confirmed'
  | 'processing'
  | 'ready_for_pickup'
  | 'delivering'
  | 'delivered'
  | 'cancelled';

export interface OrderItem {
  productId: string;
  productName: string;
  image?: string;
  color: string;
  size: string;
  quantity: number;
  price: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  customerId: string | { _id: string; firstName: string; lastName: string; email: string; phone?: string };
  branchId?: string | Branch;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryPrice: number;
  totalPrice: number;
  customerName: string;
  phone: string;
  address?: string;
  city?: string;
  deliveryMethod?: 'courier' | 'pickup';
  deliveryType: 'pickup' | 'delivery' | 'courier';
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: OrderStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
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
  productCount?: number;
}

export interface BranchManagerSummary {
  _id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  role?: UserRole;
  branchId?: string | null;
}

export interface Branch {
  _id: string;
  name: string;
  address: string;
  phone: string;
  workingHours: string;
  managerId?: string | BranchManagerSummary | null;
  isActive: boolean;
  totalStock?: number;
  reservedStock?: number;
  availableStock?: number;
  variantsCount?: number;
  totalOrders?: number;
  totalSales?: number;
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
  totalStock?: number;
  availableStock?: number;
  activeDiscountTitle?: string | null;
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

// Week 4 Admin Dashboard Types

export interface InventoryItem {
  _id: string;
  productId: {
    _id: string;
    name: string;
    brand: string;
    sku: string;
    images: string[];
    price: number;
  };
  branchId: {
    _id: string;
    name: string;
    address: string;
    phone?: string;
  };
  color: string;
  size: string;
  stock: number;
  reservedStock: number;
  availableStock: number;
  updatedAt: string;
}

export interface InventoryLogItem {
  _id: string;
  productId: {
    _id: string;
    name: string;
    sku: string;
    brand: string;
    images: string[];
  };
  branchId: {
    _id: string;
    name: string;
    address: string;
  };
  color: string;
  size: string;
  previousStock: number;
  change: number;
  newStock: number;
  reason: string;
  referenceId?: string;
  createdBy: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  createdAt: string;
}

export interface AdminCustomer extends User {
  ordersCount: number;
  totalSpent: number;
  lastOrderDate?: string | null;
}

export interface DiscountCampaign {
  _id: string;
  title: string;
  type: 'percentage' | 'fixed';
  value: number;
  productIds: Array<{ _id: string; name: string; sku: string; price: number; images: string[] }>;
  categoryIds: Array<{ _id: string; name: string; slug: string }>;
  branchId?: { _id: string; name: string } | string | null;
  startDate: string;
  endDate: string;
  isActive: boolean;
  computedStatus?: 'Active' | 'Scheduled' | 'Expired' | 'Inactive';
  createdAt: string;
}

export interface StoreSettings {
  _id?: string;
  storeName: string;
  logo: string;
  phone: string;
  email: string;
  address: string;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  updatedAt?: string;
}

export interface OverviewKPIs {
  totalProducts: number;
  totalOrders: number;
  todayOrders: number;
  totalCustomers: number;
  todaySales: number;
  monthlySales: number;
  totalRevenue: number;
  totalDiscountsGiven: number;
  lowStockCount: number;
  lowStockItems: InventoryItem[];
}

export interface SalesSeriesPoint {
  date?: string;
  week?: string;
  month?: string;
  label: string;
  orders: number;
  revenue: number;
  discounts: number;
}

export interface BranchComparisonRow {
  branchId: string;
  branchName: string;
  shortName: string;
  ordersCount: number;
  deliveredCount: number;
  revenue: number;
  discounts: number;
  avgOrderValue: number;
  totalStock: number;
  reservedStock: number;
  availableStock: number;
}

export interface ProductAnalyticsMetric {
  productId: string;
  name: string;
  sku: string;
  brand: string;
  price: number;
  categoryId: string;
  categoryName: string;
  image: string;
  unitsSold: number;
  revenue: number;
}

export interface CategorySalesBreakdown {
  categoryName: string;
  unitsSold: number;
  revenue: number;
  productCount: number;
}

export interface ProductAnalyticsResponse {
  success: boolean;
  topProducts: ProductAnalyticsMetric[];
  leastProducts: ProductAnalyticsMetric[];
  categoryBreakdown: CategorySalesBreakdown[];
  revenueSummary: {
    grossSubtotal: number;
    totalDiscounts: number;
    deliveryRevenue: number;
    netRevenue: number;
  };
}

