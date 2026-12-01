import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Heart,
  ShoppingBag,
  Menu,
  User as UserIcon,
  LogOut,
  Package,
  Shield,
  Sun,
  Moon,
  ChevronDown,
  Globe,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '../../context/CartContext';
import { useFavorites } from '../../context/FavoritesContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage, SupportedLanguage } from '../../context/LanguageContext';
import { SearchModal } from '../common/SearchModal';
import { MobileMenu } from './MobileMenu';
import { EditorialLink, LUXURY_EASE } from '../common/EkonMotion';

const LANGUAGE_OPTIONS: Array<{ code: SupportedLanguage; label: string; native: string }> = [
  { code: 'en', label: 'EN', native: 'English' },
  { code: 'uz', label: 'UZ', native: "O'zbekcha" },
  { code: 'ru', label: 'RU', native: 'Русский' },
];

export const Header: React.FC = () => {
  const { totalItemCount, toggleCartDrawer } = useCart();
  const { totalFavoritesCount } = useFavorites();
  const { user, isAuthenticated, logout } = useAuth();
  const { showToast } = useToast();
  const { isDark, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);

  const userDropdownRef = useRef<HTMLDivElement>(null);
  const langDropdownRef = useRef<HTMLDivElement>(null);

  const isHomePage = location.pathname === '/';
  // On Hero top (before scroll), keep crisp white ink even if light theme is active
  const useLightInk = isDark || (isHomePage && !isScrolled);

  const handleLogout = () => {
    logout();
    setIsUserDropdownOpen(false);
    showToast({
      type: 'info',
      title: t.nav.signOut,
      message: 'Session ended safely.',
    });
    navigate('/');
  };

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target as Node)) {
        setIsUserDropdownOpen(false);
      }
      if (langDropdownRef.current && !langDropdownRef.current.contains(e.target as Node)) {
        setIsLangDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [location.pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
        setIsUserDropdownOpen(false);
        setIsLangDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const searchParams = new URLSearchParams(location.search);
  const activeGender = searchParams.get('gender');
  const isHomeActive = location.pathname === '/';
  const isWomenActive = location.pathname === '/catalog' && activeGender === 'Women';
  const isMenActive = location.pathname === '/catalog' && activeGender === 'Men';

  const headerSurfaceClass = isScrolled
    ? isDark
      ? 'bg-[#0A0A0A]/65 backdrop-blur-2xl saturate-150 border-b border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_30px_rgba(0,0,0,0.45)] py-3.5 text-white'
      : 'bg-white/65 backdrop-blur-2xl saturate-150 border-b border-black/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_10px_30px_rgba(0,0,0,0.06)] py-3.5 text-[#0A0A0A]'
    : `bg-transparent border-b border-transparent py-5 ${
        isHomePage ? 'text-white' : 'text-[#0A0A0A] dark:text-white'
      }`;

  const liquidBadgeClass = useLightInk
    ? 'backdrop-blur-md border border-white/30 bg-white/15 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.4)]'
    : 'backdrop-blur-md border border-black/20 bg-black/10 text-[#0A0A0A] shadow-[inset_0_1px_1px_rgba(255,255,255,0.75)]';

  const liquidPopoverClass = isDark
    ? 'backdrop-blur-2xl rounded-2xl border border-white/20 bg-[#111111]/80 text-white shadow-[0_24px_50px_rgba(0,0,0,0.65)]'
    : 'backdrop-blur-2xl rounded-2xl border border-black/10 bg-white/85 text-[#0A0A0A] shadow-[0_24px_50px_rgba(0,0,0,0.12)]';

  const iconHoverClass = useLightInk ? 'hover:bg-white/10' : 'hover:bg-black/5';

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-40 w-full transition-all duration-500 ${headerSurfaceClass}`}>
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex items-center justify-between gap-4">
            {/* Left: Brand Monogram & Mobile Menu Trigger */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className={`lg:hidden w-8 h-8 rounded-full flex items-center justify-center transition-colors ${iconHoverClass}`}
                aria-label="Open menu"
              >
                <Menu className="w-[18px] h-[18px]" strokeWidth={1.45} />
              </button>

              <Link
                to="/"
                className="text-sm sm:text-base font-bold tracking-[0.22em] uppercase hover:opacity-75 transition-opacity whitespace-nowrap"
              >
                STYLESTORE<span className="font-light opacity-70">®</span>
              </Link>
            </div>

            {/* Center: Editorial Navigation (HOME, WOMEN, MEN, ABOUT, CONTACT) */}
            <nav className="hidden lg:flex items-center gap-8 text-[11px] uppercase tracking-[0.18em] font-medium">
              <EditorialLink to="/" active={isHomeActive}>
                {t.nav.home}
              </EditorialLink>
              <EditorialLink to="/catalog?gender=Women" active={isWomenActive}>
                {t.nav.women}
              </EditorialLink>
              <EditorialLink to="/catalog?gender=Men" active={isMenActive}>
                {t.nav.men}
              </EditorialLink>
              <EditorialLink to="/about" active={location.pathname === '/about'}>
                {t.nav.about}
              </EditorialLink>
              <EditorialLink to="/contact" active={location.pathname === '/contact'}>
                {t.nav.contact}
              </EditorialLink>
            </nav>

            {/* Right: Harmonious Utility Grouping */}
            <div className="flex items-center justify-end">
              {/* Group A: Search, Favorites, Bag, Login/Account */}
              <div className="flex items-center gap-2 sm:gap-3.5">
                <button
                  onClick={() => setIsSearchOpen(true)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${iconHoverClass}`}
                  aria-label={t.nav.searchLabel}
                  title={`${t.nav.searchLabel} (Ctrl+K)`}
                >
                  <Search className="w-[17px] h-[17px]" strokeWidth={1.45} />
                </button>

                <Link
                  to="/favorites"
                  className={`relative w-8 h-8 rounded-full flex items-center justify-center transition-colors ${iconHoverClass}`}
                  aria-label={t.nav.saved}
                  title={t.nav.wishlist}
                >
                  <Heart className="w-[17px] h-[17px]" strokeWidth={1.45} />
                  <AnimatePresence>
                    {totalFavoritesCount > 0 && (
                      <motion.span
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.5, opacity: 0 }}
                        transition={{ duration: 0.2, ease: LUXURY_EASE }}
                        className={`absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center text-[9px] font-semibold tabular-nums ${liquidBadgeClass}`}
                      >
                        {totalFavoritesCount}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>

                <button
                  onClick={toggleCartDrawer}
                  className={`relative w-8 h-8 rounded-full flex items-center justify-center transition-colors ${iconHoverClass}`}
                  aria-label={t.nav.bag}
                  title={t.nav.bag}
                >
                  <ShoppingBag className="w-[17px] h-[17px]" strokeWidth={1.45} />
                  <AnimatePresence>
                    {totalItemCount > 0 && (
                      <motion.span
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.5, opacity: 0 }}
                        transition={{ duration: 0.2, ease: LUXURY_EASE }}
                        className={`absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center text-[9px] font-semibold tabular-nums ${liquidBadgeClass}`}
                      >
                        {totalItemCount}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>

                {/* Profile / Login Popover */}
                {isAuthenticated && user ? (
                  <div className="relative" ref={userDropdownRef}>
                    <button
                      onClick={() => setIsUserDropdownOpen((prev) => !prev)}
                      className={`relative w-8 h-8 rounded-full flex items-center justify-center transition-colors ${iconHoverClass}`}
                      aria-label={t.nav.account}
                      title={`${user.firstName} ${user.lastName}`}
                    >
                      <UserIcon className="w-[17px] h-[17px]" strokeWidth={1.45} />
                      <span
                        className={`absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center text-[8px] font-bold uppercase ${liquidBadgeClass}`}
                      >
                        {user.firstName.charAt(0)}
                      </span>
                    </button>

                    <AnimatePresence>
                      {isUserDropdownOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 8, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.96 }}
                          transition={{ duration: 0.24, ease: LUXURY_EASE }}
                          className={`absolute right-0 top-full mt-3 w-60 p-1.5 z-50 text-xs ${liquidPopoverClass}`}
                        >
                          <div className="px-3.5 py-3 border-b border-black/[0.08] dark:border-white/[0.12]">
                            <p className="font-semibold truncate">
                              {user.firstName} {user.lastName}
                            </p>
                            <p className="text-[11px] opacity-60 truncate mt-0.5">{user.email}</p>
                          </div>

                          <div className="py-1.5 space-y-0.5">
                            {user.role !== 'customer' && (
                              <Link
                                to={user.role === 'warehouse_manager' ? '/admin/inventory' : '/admin'}
                                onClick={() => setIsUserDropdownOpen(false)}
                                className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] text-[11px] uppercase tracking-[0.14em] font-semibold transition-opacity hover:opacity-90"
                              >
                                <Shield className="w-3.5 h-3.5" strokeWidth={1.45} />
                                <span>{t.nav.adminConsole}</span>
                              </Link>
                            )}
                            <Link
                              to="/profile"
                              onClick={() => setIsUserDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                            >
                              <UserIcon className="w-3.5 h-3.5 opacity-65" strokeWidth={1.45} />
                              <span>{t.nav.clientProfile}</span>
                            </Link>
                            <Link
                              to="/orders"
                              onClick={() => setIsUserDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                            >
                              <Package className="w-3.5 h-3.5 opacity-65" strokeWidth={1.45} />
                              <span>{t.nav.ordersTracking}</span>
                            </Link>
                            <Link
                              to="/favorites"
                              onClick={() => setIsUserDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                            >
                              <Heart className="w-3.5 h-3.5 opacity-65" strokeWidth={1.45} />
                              <span>
                                {t.nav.wishlist} ({totalFavoritesCount})
                              </span>
                            </Link>
                          </div>

                          <div className="pt-1.5 border-t border-black/[0.08] dark:border-white/[0.12]">
                            <button
                              type="button"
                              onClick={handleLogout}
                              className="w-full text-left px-3.5 py-2 rounded-xl hover:bg-red-500/10 text-red-500 flex items-center gap-2.5 transition-colors text-[11px] uppercase tracking-[0.14em] font-semibold"
                            >
                              <LogOut className="w-3.5 h-3.5" strokeWidth={1.45} />
                              <span>{t.nav.signOut}</span>
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <Link
                    to="/login"
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${iconHoverClass}`}
                    aria-label={t.nav.signIn}
                    title={t.nav.signIn}
                  >
                    <UserIcon className="w-[17px] h-[17px]" strokeWidth={1.45} />
                  </Link>
                )}
              </div>

              {/* Vertical Hairline Divider */}
              <div className="hidden sm:block h-4 w-[1px] bg-current opacity-15 mx-3" />

              {/* Group B: Language Switcher & Theme Toggle */}
              <div className="hidden sm:flex items-center gap-2.5">
                {/* Language Switcher */}
                <div className="relative" ref={langDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setIsLangDropdownOpen((prev) => !prev)}
                    className={`h-8 px-2.5 rounded-lg inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors ${iconHoverClass}`}
                    aria-label={t.nav.language}
                  >
                    <Globe className="w-3.5 h-3.5 opacity-75" strokeWidth={1.45} />
                    <span>{language.toUpperCase()}</span>
                    <ChevronDown
                      className={`w-3 h-3 opacity-65 transition-transform duration-300 ${
                        isLangDropdownOpen ? 'rotate-180' : ''
                      }`}
                      strokeWidth={1.5}
                    />
                  </button>

                  <AnimatePresence>
                    {isLangDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.96 }}
                        transition={{ duration: 0.22, ease: LUXURY_EASE }}
                        className={`absolute right-0 top-full mt-3 w-36 p-1.5 z-50 text-xs ${liquidPopoverClass}`}
                      >
                        {LANGUAGE_OPTIONS.map((opt) => {
                          const active = language === opt.code;
                          return (
                            <button
                              key={opt.code}
                              type="button"
                              onClick={() => {
                                setLanguage(opt.code);
                                setIsLangDropdownOpen(false);
                              }}
                              className={`w-full px-3 py-2 rounded-xl flex items-center justify-between text-[11px] transition-colors ${
                                active
                                  ? 'bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] font-semibold'
                                  : 'hover:bg-black/5 dark:hover:bg-white/10'
                              }`}
                            >
                              <span className="uppercase tracking-[0.14em]">{opt.label}</span>
                              <span className="text-[10px] opacity-70">{opt.native}</span>
                            </button>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Dark / Sun Mode Toggle */}
                <button
                  type="button"
                  onClick={toggleTheme}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${iconHoverClass}`}
                  aria-label={isDark ? t.nav.lightMode : t.nav.darkMode}
                  title={isDark ? t.nav.lightMode : t.nav.darkMode}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {isDark ? (
                      <motion.span
                        key="sun"
                        initial={{ rotate: -60, opacity: 0, scale: 0.7 }}
                        animate={{ rotate: 0, opacity: 1, scale: 1 }}
                        exit={{ rotate: 60, opacity: 0, scale: 0.7 }}
                        transition={{ duration: 0.25, ease: LUXURY_EASE }}
                        className="flex items-center justify-center"
                      >
                        <Sun className="w-[17px] h-[17px]" strokeWidth={1.45} />
                      </motion.span>
                    ) : (
                      <motion.span
                        key="moon"
                        initial={{ rotate: 60, opacity: 0, scale: 0.7 }}
                        animate={{ rotate: 0, opacity: 1, scale: 1 }}
                        exit={{ rotate: -60, opacity: 0, scale: 0.7 }}
                        transition={{ duration: 0.25, ease: LUXURY_EASE }}
                        className="flex items-center justify-center"
                      >
                        <Moon className="w-[17px] h-[17px]" strokeWidth={1.45} />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        onOpenSearch={() => setIsSearchOpen(true)}
      />
    </>
  );
};
