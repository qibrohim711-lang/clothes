import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import {
  Product,
  Category,
  Branch,
  BranchManagerSummary,
  User,
  AuthResponse,
  Order,
  OrderStatus,
  InventoryItem,
  InventoryLogItem,
  AdminCustomer,
  DiscountCampaign,
  StoreSettings,
  OverviewKPIs,
  SalesSeriesPoint,
  BranchComparisonRow,
  ProductAnalyticsResponse,
  GenderType,
  SeasonType,
  Variant,
} from '../types';
import { mockProducts, mockCategories, mockBranches } from '../data/mockData';

const API_BASE_URL = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_URL || 'http://localhost:5000/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 12000,
});

// Request Interceptor: Attach Access Token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('stylestore_access_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle Token Refresh on 401
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve(token);
    }
  });
  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = localStorage.getItem('stylestore_refresh_token');
      if (!refreshToken) {
        isRefreshing = false;
        return Promise.reject(error);
      }

      try {
        const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
          refreshToken,
        });

        const { accessToken, refreshToken: newRefreshToken } = response.data;
        localStorage.setItem('stylestore_access_token', accessToken);
        if (newRefreshToken) {
          localStorage.setItem('stylestore_refresh_token', newRefreshToken);
        }

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        }

        processQueue(null, accessToken);
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        localStorage.removeItem('stylestore_access_token');
        localStorage.removeItem('stylestore_refresh_token');
        localStorage.removeItem('stylestore_user');
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export type QueryParams = Record<string, string | number | boolean | undefined>;

export interface ProductCreatePayload {
  name: string;
  slug?: string;
  description: string;
  sku: string;
  brand: string;
  categoryId: string;
  gender: GenderType;
  season: SeasonType;
  price: number;
  discountPrice?: number | null;
  images: string[];
  variants: Variant[];
  isNewArrival: boolean;
  isBestSeller: boolean;
  isActive?: boolean;
  initialStock?: Array<{ branchId: string; color: string; size: string; stock: number }>;
}

export const authAPI = {
  login: async (identifier: string, password: string): Promise<AuthResponse> => {
    const response = await apiClient.post('/auth/login', { identifier, password });
    return response.data;
  },

  register: async (userData: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    password: string;
  }): Promise<AuthResponse> => {
    const response = await apiClient.post('/auth/register', userData);
    return response.data;
  },

  getMe: async (): Promise<{ success: boolean; user: User }> => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },

  updateProfile: async (data: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    address?: string;
    city?: string;
  }): Promise<{ success: boolean; user: User }> => {
    const response = await apiClient.put('/auth/profile', data);
    return response.data;
  },

  updatePassword: async (
    currentPassword: string,
    newPassword: string
  ): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.put('/auth/password', { currentPassword, newPassword });
    return response.data;
  },

  logout: async (): Promise<void> => {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // Ignored if offline
    }
  },
};

export const productsAPI = {
  getAll: async (
    params: QueryParams = {}
  ): Promise<{
    products: Product[];
    total: number;
    totalPages: number;
    currentPage: number;
  }> => {
    try {
      const response = await apiClient.get('/products', { params });
      return {
        products: response.data.products,
        total: response.data.total,
        totalPages: response.data.totalPages,
        currentPage: response.data.currentPage,
      };
    } catch (err) {
      console.warn('[API] Products endpoint unavailable, using mock data fallback:', err);
      let list = [...mockProducts];
      if (params.search) {
        const q = String(params.search).toLowerCase();
        list = list.filter((p) => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q));
      }
      if (params.category) {
        list = list.filter((p) => p.categoryId === params.category || p.slug.includes(String(params.category)));
      }
      if (params.gender) {
        list = list.filter((p) => p.gender === params.gender);
      }
      if (params.season) {
        list = list.filter((p) => p.season === params.season);
      }
      if (params.discountOnly) {
        list = list.filter((p) => p.discountPrice && p.discountPrice > 0);
      }
      return {
        products: list,
        total: list.length,
        totalPages: Math.ceil(list.length / (Number(params.limit) || 12)),
        currentPage: Number(params.page || 1),
      };
    }
  },

  getBySlug: async (slug: string): Promise<{ product: Product; similarProducts: Product[] }> => {
    try {
      const response = await apiClient.get(`/products/${slug}`);
      return {
        product: response.data.product,
        similarProducts: response.data.similarProducts || [],
      };
    } catch (err) {
      console.warn(`[API] Product details for '${slug}' unavailable, using mock fallback:`, err);
      const found = mockProducts.find((p) => p.slug === slug || p._id === slug) || mockProducts[0];
      const similar = mockProducts.filter((p) => p.categoryId === found.categoryId && p._id !== found._id).slice(0, 4);
      return {
        product: found,
        similarProducts: similar,
      };
    }
  },

  create: async (payload: ProductCreatePayload): Promise<{ success: boolean; message: string; product: Product }> => {
    const response = await apiClient.post('/products', payload);
    return response.data;
  },

  update: async (
    id: string,
    payload: Partial<ProductCreatePayload>
  ): Promise<{ success: boolean; message: string; product: Product }> => {
    const response = await apiClient.put(`/products/${id}`, payload);
    return response.data;
  },

  delete: async (id: string, hard = false): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.delete(`/products/${id}${hard ? '?hard=true' : ''}`);
    return response.data;
  },
};

export const categoriesAPI = {
  getAll: async (includeInactive = false): Promise<Category[]> => {
    try {
      const response = await apiClient.get('/categories', {
        params: includeInactive ? { includeInactive: true } : undefined,
      });
      return response.data.categories || response.data;
    } catch (err) {
      console.warn('[API] Categories endpoint unavailable, using mock fallback:', err);
      return mockCategories;
    }
  },

  create: async (payload: {
    name: string;
    slug?: string;
    image: string;
  }): Promise<{ success: boolean; message: string; category: Category }> => {
    const response = await apiClient.post('/categories', payload);
    return response.data;
  },

  update: async (
    id: string,
    payload: Partial<{ name: string; slug: string; image: string; isActive: boolean }>
  ): Promise<{ success: boolean; message: string; category: Category }> => {
    const response = await apiClient.put(`/categories/${id}`, payload);
    return response.data;
  },

  delete: async (id: string): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.delete(`/categories/${id}`);
    return response.data;
  },
};

export const branchesAPI = {
  getAll: async (includeInactive = false): Promise<Branch[]> => {
    try {
      const response = await apiClient.get('/branches', {
        params: includeInactive ? { includeInactive: true } : undefined,
      });
      return response.data.branches || response.data;
    } catch (err) {
      console.warn('[API] Branches endpoint unavailable, using mock fallback:', err);
      return mockBranches;
    }
  },

  getStaffManagers: async (): Promise<{ success: boolean; staff: BranchManagerSummary[] }> => {
    const response = await apiClient.get('/branches/staff/managers');
    return response.data;
  },

  create: async (payload: {
    name: string;
    address: string;
    phone: string;
    workingHours: string;
    managerId?: string | null;
    isActive?: boolean;
  }): Promise<{ success: boolean; message: string; branch: Branch }> => {
    const response = await apiClient.post('/branches', payload);
    return response.data;
  },

  update: async (
    id: string,
    payload: Partial<{
      name: string;
      address: string;
      phone: string;
      workingHours: string;
      managerId: string | null;
      isActive: boolean;
    }>
  ): Promise<{ success: boolean; message: string; branch: Branch }> => {
    const response = await apiClient.put(`/branches/${id}`, payload);
    return response.data;
  },

  delete: async (id: string): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.delete(`/branches/${id}`);
    return response.data;
  },
};

export const ordersAPI = {
  create: async (orderData: {
    branchId: string;
    items: Array<{ productId: string; color: string; size: string; quantity: number }>;
    customerName: string;
    phone: string;
    deliveryMethod: 'courier' | 'pickup';
    address?: string;
    city?: string;
    paymentMethod: string;
    notes?: string;
  }): Promise<{ success: boolean; message: string; order: Order }> => {
    const response = await apiClient.post('/orders', orderData);
    return response.data;
  },

  getMyOrders: async (): Promise<{ success: boolean; count: number; orders: Order[] }> => {
    const response = await apiClient.get('/orders/my');
    return response.data;
  },

  getAllAdmin: async (
    params: QueryParams = {}
  ): Promise<{
    success: boolean;
    count: number;
    total: number;
    totalPages: number;
    currentPage: number;
    orders: Order[];
  }> => {
    const response = await apiClient.get('/orders', { params });
    return response.data;
  },

  getById: async (id: string): Promise<{ success: boolean; order: Order }> => {
    const response = await apiClient.get(`/orders/${id}`);
    return response.data;
  },

  updateStatus: async (
    id: string,
    status: OrderStatus
  ): Promise<{ success: boolean; message: string; order: Order }> => {
    const response = await apiClient.patch(`/orders/${id}/status`, { status });
    return response.data;
  },

  cancel: async (id: string): Promise<{ success: boolean; message: string; order: Order }> => {
    const response = await apiClient.patch(`/orders/${id}/cancel`);
    return response.data;
  },
};

export const inventoryAPI = {
  getAll: async (
    params: QueryParams = {}
  ): Promise<{ success: boolean; count: number; inventory: InventoryItem[] }> => {
    const response = await apiClient.get('/inventory', { params });
    return response.data;
  },

  stockIn: async (payload: {
    productId: string;
    branchId: string;
    color: string;
    size: string;
    quantity: number;
    reason: string;
  }): Promise<{ success: boolean; message: string; inventory: InventoryItem }> => {
    const response = await apiClient.post('/inventory/stock-in', payload);
    return response.data;
  },

  stockOut: async (payload: {
    productId: string;
    branchId: string;
    color: string;
    size: string;
    quantity: number;
    reason: string;
  }): Promise<{ success: boolean; message: string; inventory: InventoryItem }> => {
    const response = await apiClient.post('/inventory/stock-out', payload);
    return response.data;
  },

  getLogs: async (
    params: QueryParams = {}
  ): Promise<{
    success: boolean;
    count: number;
    total: number;
    totalPages: number;
    currentPage: number;
    logs: InventoryLogItem[];
  }> => {
    const response = await apiClient.get('/inventory/logs', { params });
    return response.data;
  },
};

export const customersAPI = {
  getAll: async (
    params: QueryParams = {}
  ): Promise<{
    success: boolean;
    count: number;
    total: number;
    totalPages: number;
    currentPage: number;
    customers: AdminCustomer[];
  }> => {
    const response = await apiClient.get('/customers', { params });
    return response.data;
  },

  getById: async (
    id: string
  ): Promise<{ success: boolean; customer: AdminCustomer; orders: Order[] }> => {
    const response = await apiClient.get(`/customers/${id}`);
    return response.data;
  },

  update: async (
    id: string,
    payload: Partial<{
      firstName: string;
      lastName: string;
      phone: string;
      address: string;
      city: string;
      isActive: boolean;
    }>
  ): Promise<{ success: boolean; message: string; customer: AdminCustomer }> => {
    const response = await apiClient.put(`/customers/${id}`, payload);
    return response.data;
  },
};

export const discountsAPI = {
  getAll: async (): Promise<{ success: boolean; count: number; discounts: DiscountCampaign[] }> => {
    const response = await apiClient.get('/discounts');
    return response.data;
  },

  create: async (payload: {
    title: string;
    type: 'percentage' | 'fixed';
    value: number;
    productIds: string[];
    categoryIds?: string[];
    branchId?: string | null;
    startDate: string;
    endDate: string;
    isActive: boolean;
  }): Promise<{ success: boolean; message: string; discount: DiscountCampaign }> => {
    const response = await apiClient.post('/discounts', payload);
    return response.data;
  },

  update: async (
    id: string,
    payload: Partial<{
      title: string;
      type: 'percentage' | 'fixed';
      value: number;
      productIds: string[];
      categoryIds: string[];
      startDate: string;
      endDate: string;
      isActive: boolean;
    }>
  ): Promise<{ success: boolean; message: string; discount: DiscountCampaign }> => {
    const response = await apiClient.put(`/discounts/${id}`, payload);
    return response.data;
  },

  delete: async (id: string): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.delete(`/discounts/${id}`);
    return response.data;
  },
};

export const reportsAPI = {
  getOverview: async (branchId?: string): Promise<{ success: boolean; overview: OverviewKPIs }> => {
    const response = await apiClient.get('/reports/overview', {
      params: branchId ? { branchId } : undefined,
    });
    return response.data;
  },

  getDaily: async (
    days = 30,
    branchId?: string
  ): Promise<{ success: boolean; days: number; data: SalesSeriesPoint[] }> => {
    const response = await apiClient.get('/reports/daily', {
      params: { days, ...(branchId ? { branchId } : {}) },
    });
    return response.data;
  },

  getWeekly: async (
    weeks = 12,
    branchId?: string
  ): Promise<{ success: boolean; weeks: number; data: SalesSeriesPoint[] }> => {
    const response = await apiClient.get('/reports/weekly', {
      params: { weeks, ...(branchId ? { branchId } : {}) },
    });
    return response.data;
  },

  getMonthly: async (branchId?: string): Promise<{ success: boolean; data: SalesSeriesPoint[] }> => {
    const response = await apiClient.get('/reports/monthly', {
      params: branchId ? { branchId } : undefined,
    });
    return response.data;
  },

  getBranches: async (): Promise<{ success: boolean; branches: BranchComparisonRow[] }> => {
    const response = await apiClient.get('/reports/branches');
    return response.data;
  },

  getProducts: async (branchId?: string): Promise<ProductAnalyticsResponse> => {
    const response = await apiClient.get('/reports/products', {
      params: branchId ? { branchId } : undefined,
    });
    return response.data;
  },
};

export const settingsAPI = {
  get: async (): Promise<{ success: boolean; settings: StoreSettings }> => {
    const response = await apiClient.get('/settings');
    return response.data;
  },

  update: async (payload: Partial<StoreSettings>): Promise<{ success: boolean; message: string; settings: StoreSettings }> => {
    const response = await apiClient.put('/settings', payload);
    return response.data;
  },
};

export const reviewsAPI = {
  create: async (
    productId: string,
    rating: number,
    comment: string
  ): Promise<{
    success: boolean;
    message: string;
    review: { _id: string; rating: number; comment: string };
    productRating: number;
    productReviewCount: number;
  }> => {
    const response = await apiClient.post(`/products/${productId}/reviews`, { rating, comment });
    return response.data;
  },
};
