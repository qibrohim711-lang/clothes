import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, Heart, ShoppingBag, Menu, User as UserIcon, ChevronDown, LogOut, CheckCircle, Package, Shield } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useFavorites } from '../../context/FavoritesContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { SearchModal } from '../common/SearchModal';
import { MobileMenu } from './MobileMenu';
import { categoriesAPI } from '../../services/api';
import { Category } from '../../types';
import { mockCategories } from '../../data/mockData';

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
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [categories, setCategories] = useState<Category[]>(mockCategories);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const userDropdownRef = useRef<HTMLDivElement>(null);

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

  const handleLogout = () => {
    logout();
    setIsUserDropdownOpen(false);
    showToast({
      type: 'info',
      title: 'Signed Out',
      message: 'You have been securely logged out.',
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
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsCategoryDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard shortcut ⌘K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 w-full transition-all duration-300">
        {/* Top Minimal Announcement Bar */}
        <div className="bg-[#111111] text-white text-[11px] py-2 px-4 border-b border-black">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <span className="hidden sm:inline font-light tracking-widest text-[#C5A46D] uppercase text-[10px]">
              Complimentary Worldwide Shipping Over $200
            </span>
            <div className="mx-auto sm:mx-0 text-center font-normal tracking-wide">
              <span>Use Code <strong className="font-semibold text-[#C5A46D]">STYLE10</strong> for 10% Off Your Order</span>
            </div>
            <Link to="/contact" className="hidden sm:inline text-stone-300 hover:text-white transition-colors text-[10px] tracking-wider uppercase">
              Store Salons
            </Link>
          </div>
        </div>

        {/* Main Navbar */}
        <div
          className={`transition-all duration-200 ${
            isScrolled
              ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-[#E5E5E5] py-3.5'
              : 'bg-white border-b border-[#E5E5E5] py-4 sm:py-5'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
            {/* Left: Mobile Hamburger & Logo */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="p-1 -ml-1 text-[#111111] hover:text-[#C5A46D] lg:hidden transition-colors"
                aria-label="Open mobile menu"
              >
                <Menu className="w-6 h-6" />
              </button>

              <Link to="/" className="flex flex-col group">
                <span className="font-serif text-2xl sm:text-3xl tracking-[0.25em] font-bold text-[#111111] group-hover:text-[#C5A46D] transition-colors">
                  STYLESTORE
                </span>
                <span className="text-[8px] tracking-[0.35em] text-[#767676] uppercase font-light -mt-0.5">
                  HAUTE COUTURE & RETAIL
                </span>
              </Link>
            </div>

            {/* Center Nav: Home, Catalog, Categories (dropdown), About Us, Contact */}
            <nav className="hidden lg:flex items-center gap-8 text-xs font-semibold uppercase tracking-wider text-[#111111]">
              <Link
                to="/"
                className={`transition-colors py-1 hover:text-[#C5A46D] ${
                  location.pathname === '/' ? 'text-[#C5A46D] border-b-2 border-[#C5A46D]' : ''
                }`}
              >
                Home
              </Link>

              <Link
                to="/catalog"
                className={`transition-colors py-1 hover:text-[#C5A46D] ${
                  location.pathname === '/catalog' && !location.search ? 'text-[#C5A46D] border-b-2 border-[#C5A46D]' : ''
                }`}
              >
                Catalog
              </Link>

              {/* Categories Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setIsCategoryDropdownOpen((prev) => !prev)}
                  className={`flex items-center gap-1 py-1 hover:text-[#C5A46D] transition-colors ${
                    isCategoryDropdownOpen ? 'text-[#C5A46D]' : ''
                  }`}
                >
                  <span>Categories</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isCategoryDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {isCategoryDropdownOpen && (
                  <div className="absolute top-full left-0 mt-3 w-64 bg-white border border-[#E5E5E5] shadow-xl py-3 grid grid-cols-2 gap-1 z-50 animate-fade-in">
                    {categories.map((cat) => (
                      <Link
                        key={cat._id}
                        to={`/catalog?category=${cat.slug}`}
                        onClick={() => setIsCategoryDropdownOpen(false)}
                        className="px-4 py-2 text-xs font-medium text-[#333333] hover:text-[#111111] hover:bg-[#F8F8F8] transition-colors capitalize"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link
                to="/about"
                className={`transition-colors py-1 hover:text-[#C5A46D] ${
                  location.pathname === '/about' ? 'text-[#C5A46D] border-b-2 border-[#C5A46D]' : ''
                }`}
              >
                About Us
              </Link>

              <Link
                to="/contact"
                className={`transition-colors py-1 hover:text-[#C5A46D] ${
                  location.pathname === '/contact' ? 'text-[#C5A46D] border-b-2 border-[#C5A46D]' : ''
                }`}
              >
                Contact
              </Link>
            </nav>

            {/* Right Actions: Search, Favorites, Cart, Login */}
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Search trigger */}
              <button
                onClick={() => setIsSearchOpen(true)}
                className="flex items-center gap-2 p-2 text-[#111111] hover:text-[#C5A46D] transition-colors"
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
                <span className="hidden md:inline text-xs font-normal text-[#767676]">Search</span>
              </button>

              {/* Favorites (Live badge count) */}
              <Link
                to="/favorites"
                className="relative p-2 text-[#111111] hover:text-red-600 transition-colors"
                aria-label="Favorites"
              >
                <Heart className="w-4 h-4" />
                {totalFavoritesCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-[#C5A46D] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                    {totalFavoritesCount}
                  </span>
                )}
              </Link>

              {/* Shopping Cart (Automatic live badge count) */}
              <button
                onClick={toggleCartDrawer}
                className="relative p-2 text-[#111111] hover:text-[#C5A46D] transition-colors"
                aria-label="Shopping bag"
              >
                <ShoppingBag className="w-4 h-4" />
                {totalItemCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-[#111111] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                    {totalItemCount}
                  </span>
                )}
              </button>

              {/* Client Account / User Dropdown */}
              {isAuthenticated && user ? (
                <div className="relative" ref={userDropdownRef}>
                  <button
                    onClick={() => setIsUserDropdownOpen((prev) => !prev)}
                    className="flex items-center gap-1.5 p-1.5 hover:text-[#C5A46D] transition-colors rounded"
                    aria-label="User Account"
                  >
                    <div className="w-6 h-6 rounded-full bg-[#111111] text-[#C5A46D] font-bold text-[10px] flex items-center justify-center uppercase border border-[#C5A46D]">
                      {user.firstName.charAt(0)}
                    </div>
                    <span className="hidden lg:inline text-xs font-semibold text-[#111111] max-w-[90px] truncate">
                      {user.firstName}
                    </span>
                    <ChevronDown className="w-3 h-3 text-[#767676]" />
                  </button>

                  {isUserDropdownOpen && (
                    <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-[#E5E5E5] shadow-2xl py-2 z-50 text-xs animate-fade-in">
                      <div className="px-4 py-3 border-b border-[#F0F0F0]">
                        <p className="font-bold text-[#111111] truncate">{user.firstName} {user.lastName}</p>
                        <p className="text-[11px] text-[#767676] truncate">{user.email}</p>
                        <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 bg-[#F8F8F8] border border-[#E5E5E5] text-[9px] uppercase tracking-wider font-semibold text-[#C5A46D]">
                          <CheckCircle className="w-2.5 h-2.5" />
                          <span>{user.role.replace('_', ' ')}</span>
                        </div>
                      </div>

                      <div className="py-1">
                        {user.role !== 'customer' && (
                          <Link
                            to={user.role === 'warehouse_manager' ? '/admin/inventory' : '/admin'}
                            onClick={() => setIsUserDropdownOpen(false)}
                            className="flex items-center gap-2 px-4 py-2 bg-[#111111] text-[#C5A46D] hover:bg-black font-semibold transition-colors"
                          >
                            <Shield className="w-3.5 h-3.5" />
                            <span>Admin Console</span>
                          </Link>
                        )}
                        <Link
                          to="/profile"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 hover:bg-[#F8F8F8] text-[#333333] hover:text-[#111111] transition-colors"
                        >
                          <UserIcon className="w-3.5 h-3.5 text-[#C5A46D]" />
                          <span>My Atelier Profile</span>
                        </Link>
                        <Link
                          to="/orders"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 hover:bg-[#F8F8F8] text-[#333333] hover:text-[#111111] transition-colors"
                        >
                          <Package className="w-3.5 h-3.5 text-[#C5A46D]" />
                          <span>My Orders & Tracking</span>
                        </Link>
                        <Link
                          to="/favorites"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 hover:bg-[#F8F8F8] text-[#333333] hover:text-[#111111] transition-colors"
                        >
                          <Heart className="w-3.5 h-3.5 text-red-500" />
                          <span>Curated Wishlist ({totalFavoritesCount})</span>
                        </Link>
                        <Link
                          to="/catalog"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="block px-4 py-2 hover:bg-[#F8F8F8] text-[#767676] hover:text-[#111111] transition-colors text-[11px]"
                        >
                          Browse Collections
                        </Link>
                      </div>

                      <div className="pt-1 border-t border-[#F0F0F0]">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full text-left px-4 py-2 hover:bg-red-50 text-red-600 flex items-center gap-2 transition-colors font-medium"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to="/login"
                  className="p-2 text-[#111111] hover:text-[#C5A46D] transition-colors"
                  aria-label="Client Account"
                  title="Sign In"
                >
                  <UserIcon className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Search Modal */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      {/* Mobile Drawer */}
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        onOpenSearch={() => setIsSearchOpen(true)}
      />
    </>
  );
};
