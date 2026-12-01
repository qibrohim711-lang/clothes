import React from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  ArrowUpRight,
  Search,
  ShoppingBag,
  Heart,
  User as UserIcon,
  LogOut,
  Shield,
  Sun,
  Moon,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '../../context/CartContext';
import { useFavorites } from '../../context/FavoritesContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage, SupportedLanguage } from '../../context/LanguageContext';
import { LUXURY_EASE } from '../common/EkonMotion';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSearch: () => void;
}

const LANGUAGES: SupportedLanguage[] = ['uz', 'ru', 'en'];

export const MobileMenu: React.FC<MobileMenuProps> = ({ isOpen, onClose, onOpenSearch }) => {
  const { totalItemCount } = useCart();
  const { totalFavoritesCount } = useFavorites();
  const { user, isAuthenticated, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();

  const navLinks = [
    { label: t.nav.home, to: '/' },
    { label: t.nav.women, to: '/catalog?gender=Women' },
    { label: t.nav.men, to: '/catalog?gender=Men' },
    { label: t.nav.about, to: '/about' },
    { label: t.nav.contact, to: '/contact' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: LUXURY_EASE }}
          className="fixed inset-0 z-50 bg-[#FAFAFA] dark:bg-[#050505] text-[#0A0A0A] dark:text-white flex flex-col justify-between lg:hidden overflow-y-auto"
        >
          {/* Top Bar */}
          <div className="px-6 py-5 border-b border-black/[0.12] dark:border-white/[0.14] flex items-center justify-between">
            <span className="text-base font-bold tracking-[0.24em] uppercase">
              STYLESTORE<span className="font-light opacity-70">®</span>
            </span>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" strokeWidth={1.45} />
            </button>
          </div>

          {/* Staggered Editorial Navigation */}
          <div className="px-6 py-8 flex-1 flex flex-col justify-center">
            <nav className="space-y-4">
              {navLinks.map((item, idx) => (
                <motion.div
                  key={item.to}
                  initial={{ y: 22, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.06 + idx * 0.05, ease: LUXURY_EASE }}
                  className="border-b border-black/[0.12] dark:border-white/[0.14] pb-3.5"
                >
                  <Link
                    to={item.to}
                    onClick={onClose}
                    className="flex items-center justify-between text-2xl sm:text-3xl font-light tracking-[-0.02em] hover:pl-2 transition-all"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="w-5 h-5 text-[#6E6E6E] dark:text-[#8E8E8E]" strokeWidth={1.4} />
                  </Link>
                </motion.div>
              ))}
            </nav>

            {/* Quick Utilities */}
            <div className="mt-8 grid grid-cols-3 rounded-2xl border border-black/[0.12] dark:border-white/[0.14] bg-[#F2F2F0] dark:bg-[#111111] divide-x divide-black/[0.12] dark:divide-white/[0.14] text-[10px] uppercase tracking-[0.16em] overflow-hidden">
              <button
                onClick={() => {
                  onClose();
                  onOpenSearch();
                }}
                className="py-3.5 flex flex-col items-center gap-1.5 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
              >
                <Search className="w-4 h-4" strokeWidth={1.45} />
                <span>{t.nav.searchLabel}</span>
              </button>
              <Link
                to="/favorites"
                onClick={onClose}
                className="py-3.5 flex flex-col items-center gap-1.5 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
              >
                <Heart className="w-4 h-4" strokeWidth={1.45} />
                <span>
                  {t.nav.saved} ({totalFavoritesCount})
                </span>
              </Link>
              <Link
                to="/cart"
                onClick={onClose}
                className="py-3.5 flex flex-col items-center gap-1.5 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" strokeWidth={1.45} />
                <span>
                  {t.nav.bag} ({totalItemCount})
                </span>
              </Link>
            </div>
          </div>

          {/* Bottom Controls: Language Switcher + Theme Toggle + Account */}
          <div className="px-6 py-5 border-t border-black/[0.12] dark:border-white/[0.14] bg-[#F2F2F0] dark:bg-[#111111] space-y-4 text-xs">
            <div className="flex items-center justify-between gap-3">
              {/* UZ | RU | EN Switcher */}
              <div className="inline-flex items-center p-1 rounded-xl border border-black/[0.12] dark:border-white/[0.14] bg-[#FAFAFA] dark:bg-[#050505]">
                {LANGUAGES.map((code) => {
                  const active = language === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setLanguage(code)}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors ${
                        active
                          ? 'bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505]'
                          : 'text-[#6E6E6E] dark:text-[#8E8E8E]'
                      }`}
                    >
                      {code.toUpperCase()}
                    </button>
                  );
                })}
              </div>

              {/* Dark / Sun Mode Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-black/[0.12] dark:border-white/[0.14] bg-[#FAFAFA] dark:bg-[#050505] text-[10px] font-semibold uppercase tracking-[0.16em]"
              >
                {isDark ? (
                  <>
                    <Sun className="w-3.5 h-3.5" strokeWidth={1.45} />
                    <span>{t.nav.lightMode}</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5" strokeWidth={1.45} />
                    <span>{t.nav.darkMode}</span>
                  </>
                )}
              </button>
            </div>

            {isAuthenticated && user ? (
              <div className="space-y-2.5 pt-2 border-t border-black/[0.08] dark:border-white/[0.1]">
                <div className="flex items-center justify-between">
                  <span className="font-medium">
                    {user.firstName} {user.lastName}
                  </span>
                  <button
                    onClick={() => {
                      logout();
                      onClose();
                    }}
                    className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.16em] text-red-500"
                  >
                    <LogOut className="w-3.5 h-3.5" strokeWidth={1.45} />
                    <span>{t.nav.signOut}</span>
                  </button>
                </div>
                <div className="flex flex-wrap gap-4 text-[11px] uppercase tracking-[0.14em] text-[#6E6E6E] dark:text-[#8E8E8E]">
                  <Link to="/profile" onClick={onClose} className="hover:text-current">
                    {t.nav.clientProfile}
                  </Link>
                  <Link to="/orders" onClick={onClose} className="hover:text-current">
                    {t.nav.ordersTracking}
                  </Link>
                  {user.role !== 'customer' && (
                    <Link
                      to={user.role === 'warehouse_manager' ? '/admin/inventory' : '/admin'}
                      onClick={onClose}
                      className="inline-flex items-center gap-1 font-semibold text-[#0A0A0A] dark:text-white"
                    >
                      <Shield className="w-3 h-3" strokeWidth={1.45} />
                      <span>Admin</span>
                    </Link>
                  )}
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={onClose}
                className="flex items-center justify-between pt-2 border-t border-black/[0.08] dark:border-white/[0.1] text-[11px] uppercase tracking-[0.18em] font-medium"
              >
                <span className="flex items-center gap-2">
                  <UserIcon className="w-4 h-4" strokeWidth={1.45} />
                  <span>{t.nav.account} / {t.nav.signIn}</span>
                </span>
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.45} />
              </Link>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
