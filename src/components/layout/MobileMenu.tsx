import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Heart, ShoppingBag, ChevronRight, User, Phone, Search, Package, LogOut } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useFavorites } from '../../context/FavoritesContext';
import { useAuth } from '../../context/AuthContext';
import { mockCategories } from '../../data/mockData';
import { categoriesAPI } from '../../services/api';
import { Category } from '../../types';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSearch: () => void;
}

export const MobileMenu: React.FC<MobileMenuProps> = ({ isOpen, onClose, onOpenSearch }) => {
  const { totalItemCount } = useCart();
  const { totalFavoritesCount } = useFavorites();
  const { user, isAuthenticated, logout } = useAuth();
  const [categories, setCategories] = useState<Category[]>(mockCategories);

  useEffect(() => {
    let isMounted = true;
    categoriesAPI.getAll().then((data) => {
      if (isMounted && data && data.length > 0) {
        setCategories(data);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden lg:hidden animate-fade-in">
      <div
        className="absolute inset-0 bg-[#111111]/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 left-0 max-w-full flex pr-10">
        <div className="w-screen max-w-sm bg-white shadow-2xl flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-[#E5E5E5]">
            <Link to="/" onClick={onClose} className="flex flex-col">
              <span className="font-serif text-xl tracking-[0.2em] font-bold text-[#111111]">
                STYLESTORE
              </span>
              <span className="text-[8px] tracking-widest text-[#767676] uppercase font-light">
                HAUTE COUTURE & RETAIL
              </span>
            </Link>
            <button
              onClick={onClose}
              className="p-2 text-[#767676] hover:text-[#111111] transition-colors"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Shortcuts: Search, Wishlist, Bag */}
          <div className="p-4 border-b border-[#E5E5E5] space-y-3 bg-[#F8F8F8]">
            <button
              onClick={() => {
                onClose();
                onOpenSearch();
              }}
              className="w-full flex items-center justify-between px-3.5 py-2.5 bg-white border border-[#E5E5E5] text-xs text-[#767676] text-left"
            >
              <span className="flex items-center gap-2">
                <Search className="w-4 h-4 text-[#767676]" />
                <span>Search by Product or Brand...</span>
              </span>
              <span className="text-[10px] bg-[#F8F8F8] px-1.5 py-0.5 border border-[#E5E5E5]">
                ⌘K
              </span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/favorites"
                onClick={onClose}
                className="flex items-center justify-between p-2.5 bg-white border border-[#E5E5E5] text-xs text-[#333333]"
              >
                <span className="flex items-center gap-1.5">
                  <Heart className="w-4 h-4 text-red-600" />
                  <span>Wishlist</span>
                </span>
                <span className="font-bold text-[#111111] bg-[#F8F8F8] px-2 py-0.5 text-[10px] border border-[#E5E5E5]">
                  {totalFavoritesCount}
                </span>
              </Link>

              <Link
                to="/cart"
                onClick={onClose}
                className="flex items-center justify-between p-2.5 bg-white border border-[#E5E5E5] text-xs text-[#333333]"
              >
                <span className="flex items-center gap-1.5">
                  <ShoppingBag className="w-4 h-4 text-[#C5A46D]" />
                  <span>Bag</span>
                </span>
                <span className="font-bold text-[#111111] bg-[#F8F8F8] px-2 py-0.5 text-[10px] border border-[#E5E5E5]">
                  {totalItemCount}
                </span>
              </Link>
            </div>
          </div>

          {/* Nav Links */}
          <div className="flex-1 overflow-y-auto p-4 space-y-1">
            <Link
              to="/"
              onClick={onClose}
              className="flex items-center justify-between px-3 py-2.5 text-sm font-semibold uppercase tracking-wider text-[#111111] hover:bg-[#F8F8F8]"
            >
              <span>Home</span>
              <ChevronRight className="w-4 h-4 text-[#767676]" />
            </Link>

            <Link
              to="/catalog"
              onClick={onClose}
              className="flex items-center justify-between px-3 py-2.5 text-sm font-semibold uppercase tracking-wider text-[#111111] hover:bg-[#F8F8F8]"
            >
              <span>Full Catalog</span>
              <ChevronRight className="w-4 h-4 text-[#767676]" />
            </Link>

            {/* Category Submenu */}
            <div className="pt-3 pb-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#767676] px-3">
                Categories
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1 px-1">
              {categories.map((cat) => (
                <Link
                  key={cat._id}
                  to={`/catalog?category=${cat.slug}`}
                  onClick={onClose}
                  className="px-2.5 py-2 text-xs font-medium text-[#333333] hover:text-[#C5A46D] hover:bg-[#F8F8F8] transition-colors capitalize"
                >
                  {cat.name}
                </Link>
              ))}
            </div>

            <div className="pt-4 border-t border-[#E5E5E5] mt-4">
              <Link
                to="/about"
                onClick={onClose}
                className="flex items-center justify-between px-3 py-2.5 text-sm text-[#333333] hover:bg-[#F8F8F8]"
              >
                <span>About Us</span>
                <ChevronRight className="w-4 h-4 text-[#767676]" />
              </Link>
              <Link
                to="/contact"
                onClick={onClose}
                className="flex items-center justify-between px-3 py-2.5 text-sm text-[#333333] hover:bg-[#F8F8F8]"
              >
                <span>Contact & Boutiques</span>
                <ChevronRight className="w-4 h-4 text-[#767676]" />
              </Link>

              {isAuthenticated && user ? (
                <>
                  <div className="pt-2 pb-1 border-t border-[#F0F0F0] mt-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#C5A46D] px-3">
                      Client Portal ({user.firstName})
                    </span>
                  </div>
                  <Link
                    to="/profile"
                    onClick={onClose}
                    className="flex items-center justify-between px-3 py-2.5 text-sm text-[#111111] font-semibold hover:bg-[#F8F8F8]"
                  >
                    <span className="flex items-center gap-2">
                      <User className="w-4 h-4 text-[#C5A46D]" />
                      <span>My Profile</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#767676]" />
                  </Link>
                  <Link
                    to="/orders"
                    onClick={onClose}
                    className="flex items-center justify-between px-3 py-2.5 text-sm text-[#111111] font-semibold hover:bg-[#F8F8F8]"
                  >
                    <span className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-[#C5A46D]" />
                      <span>My Orders</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#767676]" />
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      onClose();
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 text-left font-medium"
                  >
                    <span className="flex items-center gap-2">
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </span>
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={onClose}
                  className="flex items-center justify-between px-3 py-2.5 text-sm text-[#333333] hover:bg-[#F8F8F8]"
                >
                  <span className="flex items-center gap-2">
                    <User className="w-4 h-4 text-[#767676]" />
                    <span>Client Account (Sign In)</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#767676]" />
                </Link>
              )}
            </div>
          </div>

          {/* Footer Info */}
          <div className="p-4 border-t border-[#E5E5E5] bg-[#F8F8F8] text-xs text-[#767676] space-y-1.5">
            <div className="flex items-center gap-2 text-[#333333]">
              <Phone className="w-3.5 h-3.5" />
              <span>Concierge: +1 (212) 555-0192</span>
            </div>
            <p className="text-[11px] text-[#767676]">
              Mon - Sat: 10:00 - 20:00 EST
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
