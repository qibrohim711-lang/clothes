import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, Heart, ShoppingBag, Menu, User as UserIcon, LogOut, Package, Shield } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '../../context/CartContext';
import { useFavorites } from '../../context/FavoritesContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { SearchModal } from '../common/SearchModal';
import { MobileMenu } from './MobileMenu';
import { EditorialLink, LUXURY_EASE } from '../common/MotionPrimitives';

export const Header: React.FC = () => {
  const { totalItemCount, toggleCartDrawer } = useCart();
  const { totalFavoritesCount } = useFavorites();
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const userDropdownRef = useRef<HTMLDivElement>(null);

  const handleLogout = () => {
    logout();
    setIsUserDropdownOpen(false);
    showToast({
      type: 'info',
      title: 'Signed Out',
      message: 'Session ended safely.',
    });
    navigate('/');
  };

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target as Node)) {
        setIsUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
        setIsUserDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const searchParams = new URLSearchParams(location.search);
  const activeGender = searchParams.get('gender');
  const isWomenActive = location.pathname === '/catalog' && activeGender === 'Women';
  const isMenActive = location.pathname === '/catalog' && activeGender === 'Men';

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-500 ${
          isScrolled
            ? 'bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E5E5E5] py-4'
            : 'bg-[#FFFFFF]/75 backdrop-blur-sm border-b border-transparent py-5'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-3 items-center">
            {/* Left: Desktop Editorial Nav (WOMEN, MEN, ABOUT, CONTACT) / Mobile Hamburger */}
            <div className="flex items-center">
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden p-1 -ml-1 text-[#0A0A0A] hover:opacity-60 transition-opacity"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" strokeWidth={1.35} />
              </button>

              <nav className="hidden lg:flex items-center gap-8 text-[11px] uppercase tracking-[0.18em] font-medium text-[#0A0A0A]">
                <EditorialLink to="/catalog?gender=Women" active={isWomenActive}>
                  WOMEN
                </EditorialLink>
                <EditorialLink to="/catalog?gender=Men" active={isMenActive}>
                  MEN
                </EditorialLink>
                <EditorialLink to="/about" active={location.pathname === '/about'}>
                  ABOUT
                </EditorialLink>
                <EditorialLink to="/contact" active={location.pathname === '/contact'}>
                  CONTACT
                </EditorialLink>
              </nav>
            </div>

            {/* Center: Architectural Wordmark */}
            <div className="flex justify-center">
              <Link
                to="/"
                className="text-lg md:text-xl font-semibold tracking-[0.26em] uppercase text-[#0A0A0A] hover:opacity-75 transition-opacity whitespace-nowrap"
              >
                STYLESTORE
              </Link>
            </div>

            {/* Right: Minimalist Thin-Stroke Actions */}
            <div className="flex items-center justify-end gap-4 sm:gap-5 text-[#0A0A0A]">
              <button
                onClick={() => setIsSearchOpen(true)}
                className="p-1 hover:opacity-60 transition-opacity"
                aria-label="Search"
                title="Search (Ctrl+K)"
              >
                <Search className="w-[18px] h-[18px]" strokeWidth={1.35} />
              </button>

              <Link
                to="/favorites"
                className="relative p-1 hover:opacity-60 transition-opacity flex items-center gap-1"
                aria-label="Favorites"
              >
                <Heart className="w-[18px] h-[18px]" strokeWidth={1.35} />
                {totalFavoritesCount > 0 && (
                  <span className="text-[10px] font-medium tracking-wider text-[#0A0A0A] tabular-nums">
                    ({totalFavoritesCount})
                  </span>
                )}
              </Link>

              <button
                onClick={toggleCartDrawer}
                className="relative p-1 hover:opacity-60 transition-opacity flex items-center gap-1"
                aria-label="Shopping Bag"
              >
                <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.35} />
                {totalItemCount > 0 && (
                  <span className="text-[10px] font-medium tracking-wider text-[#0A0A0A] tabular-nums">
                    ({totalItemCount})
                  </span>
                )}
              </button>

              {/* Profile / Account Dropdown */}
              {isAuthenticated && user ? (
                <div className="relative" ref={userDropdownRef}>
                  <button
                    onClick={() => setIsUserDropdownOpen((prev) => !prev)}
                    className="p-1 hover:opacity-60 transition-opacity flex items-center gap-1.5"
                    aria-label="Account"
                  >
                    <UserIcon className="w-[18px] h-[18px]" strokeWidth={1.35} />
                    <span className="hidden xl:inline text-[11px] uppercase tracking-[0.14em] font-medium max-w-[80px] truncate">
                      {user.firstName}
                    </span>
                  </button>

                  <AnimatePresence>
                    {isUserDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.25, ease: LUXURY_EASE }}
                        className="absolute right-0 top-full mt-3 w-56 bg-[#FFFFFF] border border-[#E6E6E4] py-2 z-50 text-xs rounded-none"
                      >
                        <div className="px-4 py-3 border-b border-[#E6E6E4]">
                          <p className="font-medium text-[#0A0A0A] truncate">
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="text-[11px] text-[#737373] truncate">{user.email}</p>
                        </div>

                        <div className="py-1">
                          {user.role !== 'customer' && (
                            <Link
                              to={user.role === 'warehouse_manager' ? '/admin/inventory' : '/admin'}
                              onClick={() => setIsUserDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2.5 bg-[#0A0A0A] text-[#FFFFFF] hover:bg-[#1A1A1A] text-[11px] uppercase tracking-[0.14em] transition-colors"
                            >
                              <Shield className="w-3.5 h-3.5" strokeWidth={1.35} />
                              <span>Admin Console</span>
                            </Link>
                          )}
                          <Link
                            to="/profile"
                            onClick={() => setIsUserDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-[#F4F4F2] text-[#1A1A1A] transition-colors"
                          >
                            <UserIcon className="w-3.5 h-3.5 text-[#737373]" strokeWidth={1.35} />
                            <span>Client Profile</span>
                          </Link>
                          <Link
                            to="/orders"
                            onClick={() => setIsUserDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-[#F4F4F2] text-[#1A1A1A] transition-colors"
                          >
                            <Package className="w-3.5 h-3.5 text-[#737373]" strokeWidth={1.35} />
                            <span>Orders & Tracking</span>
                          </Link>
                          <Link
                            to="/favorites"
                            onClick={() => setIsUserDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-[#F4F4F2] text-[#1A1A1A] transition-colors"
                          >
                            <Heart className="w-3.5 h-3.5 text-[#737373]" strokeWidth={1.35} />
                            <span>Wishlist ({totalFavoritesCount})</span>
                          </Link>
                        </div>

                        <div className="pt-1 border-t border-[#E6E6E4]">
                          <button
                            type="button"
                            onClick={handleLogout}
                            className="w-full text-left px-4 py-2.5 hover:bg-[#F4F4F2] text-[#991B1B] flex items-center gap-2.5 transition-colors text-[11px] uppercase tracking-[0.14em] font-medium"
                          >
                            <LogOut className="w-3.5 h-3.5" strokeWidth={1.35} />
                            <span>Sign Out</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="p-1 hover:opacity-60 transition-opacity"
                  aria-label="Sign In"
                  title="Account"
                >
                  <UserIcon className="w-[18px] h-[18px]" strokeWidth={1.35} />
                </Link>
              )}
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
