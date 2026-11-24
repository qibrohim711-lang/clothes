import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { Product } from '../types';
import { mockProducts } from '../data/mockData';
import { useToast } from './ToastContext';

interface FavoritesContextType {
  favoriteIds: string[];
  favoriteProducts: Product[];
  totalFavoritesCount: number;
  isFavorite: (productId: string) => boolean;
  toggleFavorite: (product: Product) => void;
  addToFavorites: (product: Product) => void;
  removeFromFavorites: (productId: string) => void;
  clearFavorites: () => void;
}

const FAVORITES_STORAGE_KEY = 'stylestore_favorites_v2';

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const FavoritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showToast } = useToast();

  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : ['prod_001', 'prod_007'];
    } catch {
      return ['prod_001', 'prod_007'];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds));
    } catch (err) {
      console.error('Failed to save favorites to localStorage', err);
    }
  }, [favoriteIds]);

  const isFavorite = useCallback(
    (productId: string) => {
      return favoriteIds.includes(productId);
    },
    [favoriteIds]
  );

  const addToFavorites = useCallback(
    (product: Product) => {
      const id = product._id;
      setFavoriteIds((prev) => {
        if (prev.includes(id)) return prev;
        return [...prev, id];
      });

      showToast({
        type: 'success',
        title: 'Saved to Wishlist',
        message: product.name,
      });
    },
    [showToast]
  );

  const removeFromFavorites = useCallback(
    (productId: string) => {
      const matched = mockProducts.find((p) => p._id === productId || p.slug === productId);
      setFavoriteIds((prev) => prev.filter((id) => id !== productId));

      showToast({
        type: 'info',
        title: 'Removed from Wishlist',
        message: matched ? matched.name : undefined,
      });
    },
    [showToast]
  );

  const toggleFavorite = useCallback(
    (product: Product) => {
      if (favoriteIds.includes(product._id)) {
        removeFromFavorites(product._id);
      } else {
        addToFavorites(product);
      }
    },
    [favoriteIds, addToFavorites, removeFromFavorites]
  );

  const clearFavorites = useCallback(() => {
    setFavoriteIds([]);
  }, []);

  const favoriteProducts = useMemo(() => {
    return mockProducts.filter((product) => favoriteIds.includes(product._id));
  }, [favoriteIds]);

  const totalFavoritesCount = favoriteIds.length;

  return (
    <FavoritesContext.Provider
      value={{
        favoriteIds,
        favoriteProducts,
        totalFavoritesCount,
        isFavorite,
        toggleFavorite,
        addToFavorites,
        removeFromFavorites,
        clearFavorites,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = (): FavoritesContextType => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};
