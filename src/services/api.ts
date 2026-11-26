import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { Product, Category, Branch, User, AuthResponse, Order } from '../types';
import { mockProducts, mockCategories, mockBranches } from '../data/mockData';

const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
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
  reject: (reason?: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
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

    if (error.response?.status === 401 && !originalRequest._retry) {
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

// Typed API modules with automatic mock fallback if backend is offline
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

  updatePassword: async (currentPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> => {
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
  getAll: async (params: Record<string, any> = {}): Promise<{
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
      // Client-side mock filter fallback
      let list = [...mockProducts];
      if (params.search) {
        const q = String(params.search).toLowerCase();
        list = list.filter((p) => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q));
      }
      if (params.category) {
        list = list.filter((p) => p.categoryId === params.category || p.slug.includes(params.category));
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
        totalPages: Math.ceil(list.length / (params.limit || 12)),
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
};

export const categoriesAPI = {
  getAll: async (): Promise<Category[]> => {
    try {
      const response = await apiClient.get('/categories');
      return response.data.categories || response.data;
    } catch (err) {
      console.warn('[API] Categories endpoint unavailable, using mock fallback:', err);
      return mockCategories;
    }
  },
};

export const branchesAPI = {
  getAll: async (): Promise<Branch[]> => {
    try {
      const response = await apiClient.get('/branches');
      return response.data.branches || response.data;
    } catch (err) {
      console.warn('[API] Branches endpoint unavailable, using mock fallback:', err);
      return mockBranches;
    }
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

  getById: async (id: string): Promise<{ success: boolean; order: Order }> => {
    const response = await apiClient.get(`/orders/${id}`);
    return response.data;
  },

  cancel: async (id: string): Promise<{ success: boolean; message: string; order: Order }> => {
    const response = await apiClient.patch(`/orders/${id}/cancel`);
    return response.data;
  },
};

export const reviewsAPI = {
  create: async (
    productId: string,
    rating: number,
    comment: string
  ): Promise<{ success: boolean; message: string; review: any; productRating: number; productReviewCount: number }> => {
    const response = await apiClient.post(`/products/${productId}/reviews`, { rating, comment });
    return response.data;
  },
};
