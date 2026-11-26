import React from 'react';
import { Link } from 'react-router-dom';
import { X, ArrowUpRight, Search, ShoppingBag, Heart, User as UserIcon, LogOut, Shield } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '../../context/CartContext';
import { useFavorites } from '../../context/FavoritesContext';
import { useAuth } from '../../context/AuthContext';
import { LUXURY_EASE } from '../common/MotionPrimitives';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSearch: () => void;
}

const EDITORIAL_LINKS = [
  { label: 'WOMEN', to: '/catalog?gender=Women' },
  { label: 'MEN', to: '/catalog?gender=Men' },
  { label: 'ABOUT', to: '/about' },
  { label: 'CONTACT', to: '/contact' },
];

export const MobileMenu: React.FC<MobileMenuProps> = ({ isOpen, onClose, onOpenSearch }) => {
  const { totalItemCount } = useCart();
  const { totalFavoritesCount } = useFavorites();
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: LUXURY_EASE }}
          className="fixed inset-0 z-50 bg-[#FFFFFF] flex flex-col justify-between lg:hidden overflow-y-auto"
        >
          {/* Top Bar */}
          <div className="px-6 py-5 border-b border-[#E6E6E4] flex items-center justify-between">
            <span className="text-base font-semibold tracking-[0.26em] uppercase text-[#0A0A0A]">
              STYLESTORE
            </span>
            <button
              onClick={onClose}
              className="p-1 text-[#0A0A0A] hover:opacity-60 transition-opacity"
              aria-label="Close menu"
            >
              <X className="w-6 h-6" strokeWidth={1.35} />
            </button>
          </div>

          {/* Staggered Editorial Navigation */}
          <div className="px-6 py-10 flex-1 flex flex-col justify-center">
            <nav className="space-y-6">
              {EDITORIAL_LINKS.map((item, idx) => (
                <motion.div
                  key={item.label}
                  initial={{ y: 24, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.55, delay: 0.08 + idx * 0.06, ease: LUXURY_EASE }}
                  className="border-b border-[#E6E6E4] pb-4"
                >
                  <Link
                    to={item.to}
                    onClick={onClose}
                    className="flex items-center justify-between text-3xl font-light tracking-[-0.02em] text-[#0A0A0A] hover:pl-2 transition-all"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="w-5 h-5 text-[#737373]" strokeWidth={1.35} />
                  </Link>
                </motion.div>
              ))}
            </nav>

            {/* Quick Utilities */}
            <div className="mt-10 grid grid-cols-3 border border-[#E6E6E4] divide-x divide-[#E6E6E4] text-[11px] uppercase tracking-[0.16em]">
              <button
                onClick={() => {
                  onClose();
                  onOpenSearch();
                }}
                className="py-3.5 flex flex-col items-center gap-1.5 text-[#0A0A0A] hover:bg-[#F4F4F2]"
              >
                <Search className="w-4 h-4" strokeWidth={1.35} />
                <span>Search</span>
              </button>
              <Link
                to="/favorites"
                onClick={onClose}
                className="py-3.5 flex flex-col items-center gap-1.5 text-[#0A0A0A] hover:bg-[#F4F4F2]"
              >
                <Heart className="w-4 h-4" strokeWidth={1.35} />
                <span>Saved ({totalFavoritesCount})</span>
              </Link>
              <Link
                to="/cart"
                onClick={onClose}
                className="py-3.5 flex flex-col items-center gap-1.5 text-[#0A0A0A] hover:bg-[#F4F4F2]"
              >
                <ShoppingBag className="w-4 h-4" strokeWidth={1.35} />
                <span>Bag ({totalItemCount})</span>
              </Link>
            </div>
          </div>

          {/* Account Footer */}
          <div className="px-6 py-6 border-t border-[#E6E6E4] bg-[#F4F4F2] space-y-3 text-xs">
            {isAuthenticated && user ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[#0A0A0A]">
                    {user.firstName} {user.lastName}
                  </span>
                  <button
                    onClick={() => {
                      logout();
                      onClose();
                    }}
                    className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.16em] text-[#991B1B]"
                  >
                    <LogOut className="w-3.5 h-3.5" strokeWidth={1.35} />
                    <span>Sign Out</span>
                  </button>
                </div>
                <div className="flex flex-wrap gap-4 pt-1 text-[11px] uppercase tracking-[0.14em] text-[#737373]">
                  <Link to="/profile" onClick={onClose} className="hover:text-[#0A0A0A]">
                    Profile
                  </Link>
                  <Link to="/orders" onClick={onClose} className="hover:text-[#0A0A0A]">
                    Orders
                  </Link>
                  {user.role !== 'customer' && (
                    <Link
                      to={user.role === 'warehouse_manager' ? '/admin/inventory' : '/admin'}
                      onClick={onClose}
                      className="inline-flex items-center gap-1 text-[#0A0A0A] font-semibold"
                    >
                      <Shield className="w-3 h-3" strokeWidth={1.35} />
                      <span>Admin</span>
                    </Link>
                  )}
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={onClose}
                className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] font-medium text-[#0A0A0A]"
              >
                <span className="flex items-center gap-2">
                  <UserIcon className="w-4 h-4" strokeWidth={1.35} />
                  <span>Client Account / Sign In</span>
                </span>
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.35} />
              </Link>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
