import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { authAPI } from '../services/api';

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (identifier: string, password: string) => Promise<User>;
  register: (data: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<void>;
  logout: () => void;
  updateProfile: (data: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    address?: string;
    city?: string;
  }) => Promise<void>;
  updatePassword: (currentPassword: string, newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const savedUser = localStorage.getItem('stylestore_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [accessToken, setAccessToken] = useState<string | null>(() => {
    return localStorage.getItem('stylestore_access_token') || null;
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Sync session on initial load
  useEffect(() => {
    const verifySession = async () => {
      const token = localStorage.getItem('stylestore_access_token');
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await authAPI.getMe();
        if (response.success && response.user) {
          setUser(response.user);
          localStorage.setItem('stylestore_user', JSON.stringify(response.user));
        }
      } catch (err) {
        console.warn('[Auth] Session validation failed or server offline, retaining cached user.');
      } finally {
        setIsLoading(false);
      }
    };

    verifySession();
  }, []);

  const login = async (identifier: string, password: string): Promise<User> => {
    setIsLoading(true);
    try {
      const data = await authAPI.login(identifier, password);
      setUser(data.user);
      setAccessToken(data.accessToken);

      localStorage.setItem('stylestore_user', JSON.stringify(data.user));
      localStorage.setItem('stylestore_access_token', data.accessToken);
      localStorage.setItem('stylestore_refresh_token', data.refreshToken);
      return data.user;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    password: string;
  }) => {
    setIsLoading(true);
    try {
      const data = await authAPI.register(userData);
      setUser(data.user);
      setAccessToken(data.accessToken);

      localStorage.setItem('stylestore_user', JSON.stringify(data.user));
      localStorage.setItem('stylestore_access_token', data.accessToken);
      localStorage.setItem('stylestore_refresh_token', data.refreshToken);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    authAPI.logout();
    setUser(null);
    setAccessToken(null);
    localStorage.removeItem('stylestore_user');
    localStorage.removeItem('stylestore_access_token');
    localStorage.removeItem('stylestore_refresh_token');
  };

  const updateProfile = async (data: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    address?: string;
    city?: string;
  }) => {
    const res = await authAPI.updateProfile(data);
    if (res.success && res.user) {
      setUser(res.user);
      localStorage.setItem('stylestore_user', JSON.stringify(res.user));
    }
  };

  const updatePassword = async (currentPassword: string, newPassword: string) => {
    await authAPI.updatePassword(currentPassword, newPassword);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isLoading,
        isAuthenticated: !!user && !!accessToken,
        login,
        register,
        logout,
        updateProfile,
        updatePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
