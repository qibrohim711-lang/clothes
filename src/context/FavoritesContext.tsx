import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { Product } from '../types';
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

const FAVORITES_PRODUCTS_KEY = 'stylestore_favorite_products_v2';

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const FavoritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showToast } = useToast();

  const [favoriteProducts, setFavoriteProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_PRODUCTS_KEY);
      return saved ? (JSON.parse(saved) as Product[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_PRODUCTS_KEY, JSON.stringify(favoriteProducts));
    } catch (err) {
      console.error('Failed to save favorites to localStorage', err);
    }
  }, [favoriteProducts]);

  const favoriteIds = useMemo(() => favoriteProducts.map((p) => p._id), [favoriteProducts]);

  const isFavorite = useCallback(
    (productId: string) => {
      return favoriteIds.includes(productId);
    },
    [favoriteIds]
  );

  const addToFavorites = useCallback(
    (product: Product) => {
      setFavoriteProducts((prev) => {
        if (prev.some((item) => item._id === product._id)) return prev;
        return [...prev, product];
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
      const matched = favoriteProducts.find((p) => p._id === productId || p.slug === productId);
      setFavoriteProducts((prev) => prev.filter((item) => item._id !== productId));

      showToast({
        type: 'info',
        title: 'Removed from Wishlist',
        message: matched ? matched.name : undefined,
      });
    },
    [favoriteProducts, showToast]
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
    setFavoriteProducts([]);
  }, []);

  const totalFavoritesCount = favoriteProducts.length;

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
