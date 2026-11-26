import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { CartItem, CartSummary, PromoCode } from '../types';
import { settingsAPI } from '../services/api';
import { useToast } from './ToastContext';

interface CartContextType {
  items: CartItem[];
  addToCart: (item: Omit<CartItem, 'id'>) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  appliedPromo: PromoCode | null;
  applyPromo: (code: string) => { success: boolean; message: string };
  removePromo: () => void;
  summary: CartSummary;
  totalItemCount: number;
  isCartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  toggleCartDrawer: () => void;
  selectedBranchId: string;
  setSelectedBranchId: (branchId: string) => void;
}

const CART_STORAGE_KEY = 'stylestore_cart_items_v2';
const PROMO_STORAGE_KEY = 'stylestore_applied_promo_v2';
const BRANCH_STORAGE_KEY = 'stylestore_selected_branch';
const FREE_SHIPPING_THRESHOLD = 200;
const STANDARD_SHIPPING_RATE = 15;
const ESTIMATED_TAX_RATE = 0.08875;

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showToast } = useToast();

  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(() => {
    try {
      const saved = localStorage.getItem(PROMO_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as PromoCode) : null;
    } catch {
      return null;
    }
  });

  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);

  const [shippingFee, setShippingFee] = useState(STANDARD_SHIPPING_RATE);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(FREE_SHIPPING_THRESHOLD);

  useEffect(() => {
    settingsAPI
      .get()
      .then((res) => {
        if (res.settings) {
          setShippingFee(res.settings.deliveryFee ?? STANDARD_SHIPPING_RATE);
          setFreeShippingThreshold(res.settings.freeDeliveryThreshold ?? FREE_SHIPPING_THRESHOLD);
        }
      })
      .catch(() => {
        // Retain standard rates if settings API temporarily unreachable
      });
  }, []);

  const [selectedBranchId, setSelectedBranchIdState] = useState<string>(() => {
    try {
      return localStorage.getItem(BRANCH_STORAGE_KEY) || 'br_001';
    } catch {
      return 'br_001';
    }
  });

  const setSelectedBranchId = useCallback((branchId: string) => {
    setSelectedBranchIdState(branchId);
    try {
      localStorage.setItem(BRANCH_STORAGE_KEY, branchId);
    } catch (err) {
      console.error('Failed to save selected branch to localStorage', err);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (err) {
      console.error('Failed to save cart to localStorage', err);
    }
  }, [items]);

  useEffect(() => {
    try {
      if (appliedPromo) {
        localStorage.setItem(PROMO_STORAGE_KEY, JSON.stringify(appliedPromo));
      } else {
        localStorage.removeItem(PROMO_STORAGE_KEY);
      }
    } catch (err) {
      console.error('Failed to save promo to localStorage', err);
    }
  }, [appliedPromo]);

  const addToCart = useCallback(
    (newItem: Omit<CartItem, 'id'>) => {
      const compositeId = `${newItem.productId}_${slugify(newItem.color)}_${slugify(newItem.size)}`;

      setItems((prevItems) => {
        const existingIndex = prevItems.findIndex((item) => item.id === compositeId);

        if (existingIndex > -1) {
          const current = prevItems[existingIndex];
          const newQty = Math.min(current.quantity + newItem.quantity, current.maxStock);

          const updated = [...prevItems];
          updated[existingIndex] = {
            ...current,
            quantity: newQty,
          };
          return updated;
        }

        const itemToAdd: CartItem = {
          ...newItem,
          id: compositeId,
          quantity: Math.min(newItem.quantity, Math.max(1, newItem.maxStock)),
        };
        return [...prevItems, itemToAdd];
      });

      showToast({
        type: 'success',
        title: 'Added to Shopping Bag',
        message: `${newItem.name} (${newItem.color}, ${newItem.size})`,
      });

      setIsCartDrawerOpen(true);
    },
    [showToast]
  );

  const removeFromCart = useCallback(
    (id: string) => {
      setItems((prev) => {
        const itemToRemove = prev.find((item) => item.id === id);
        if (itemToRemove) {
          showToast({
            type: 'info',
            title: 'Removed from Bag',
            message: itemToRemove.name,
          });
        }
        return prev.filter((item) => item.id !== id);
      });
    },
    [showToast]
  );

  const updateQuantity = useCallback(
    (id: string, quantity: number) => {
      if (quantity <= 0) {
        removeFromCart(id);
        return;
      }

      setItems((prev) =>
        prev.map((item) => {
          if (item.id === id) {
            const cappedQty = Math.min(Math.max(1, quantity), item.maxStock);
            return { ...item, quantity: cappedQty };
          }
          return item;
        })
      );
    },
    [removeFromCart]
  );

  const clearCart = useCallback(() => {
    setItems([]);
    setAppliedPromo(null);
  }, []);

  const applyPromo = useCallback(
    (_inputCode: string): { success: boolean; message: string } => {
      return {
        success: false,
        message: 'Promotional campaign discounts are evaluated and applied automatically on eligible items at checkout.',
      };
    },
    []
  );

  const removePromo = useCallback(() => {
    setAppliedPromo(null);
    showToast({
      type: 'info',
      title: 'Promo Removed',
    });
  }, [showToast]);

  const totalItemCount = useMemo(() => {
    return items.reduce((total, item) => total + item.quantity, 0);
  }, [items]);

  const summary: CartSummary = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    let discount = 0;
    if (appliedPromo) {
      if (appliedPromo.discountPercentage) {
        discount = (subtotal * appliedPromo.discountPercentage) / 100;
      } else if (appliedPromo.discountAmount) {
        discount = appliedPromo.discountAmount;
      }
    }

    const discountedSubtotal = Math.max(0, subtotal - discount);
    const hasFreeShipping =
      (freeShippingThreshold > 0 && subtotal >= freeShippingThreshold) || items.length === 0;
    const shipping = hasFreeShipping || items.length === 0 ? 0 : shippingFee;
    const estimatedTax = discountedSubtotal * ESTIMATED_TAX_RATE;
    const total = discountedSubtotal + shipping + estimatedTax;

    const amountNeededForFreeShipping =
      freeShippingThreshold > 0 ? Math.max(0, freeShippingThreshold - subtotal) : 0;

    return {
      subtotal,
      discount,
      shipping,
      estimatedTax,
      total,
      freeShippingThreshold,
      amountNeededForFreeShipping,
      hasFreeShipping,
      appliedPromo: appliedPromo || undefined,
    };
  }, [items, appliedPromo, freeShippingThreshold, shippingFee]);

  const openCartDrawer = () => setIsCartDrawerOpen(true);
  const closeCartDrawer = () => setIsCartDrawerOpen(false);
  const toggleCartDrawer = () => setIsCartDrawerOpen((prev) => !prev);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        appliedPromo,
        applyPromo,
        removePromo,
        summary,
        totalItemCount,
        isCartDrawerOpen,
        openCartDrawer,
        closeCartDrawer,
        toggleCartDrawer,
        selectedBranchId,
        setSelectedBranchId,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]/g, '-');
}
