import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User as UserIcon,
  Lock,
  Heart,
  Package,
  Loader2,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import { useToast } from '../context/ToastContext';
import { ordersAPI } from '../services/api';
import { Order, Product } from '../types';
import { formatCurrency, formatDate } from '../utils/formatters';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

type ProfileTab = 'personal' | 'security' | 'wishlist' | 'orders';

export const ProfilePage: React.FC = () => {
  const { user, isAuthenticated, isLoading: authLoading, updateProfile, updatePassword, logout } = useAuth();
  const { favoriteProducts, toggleFavorite } = useFavorites();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<ProfileTab>('personal');
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Profile Form State
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    address: '',
    city: '',
  });
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  // Password Form State
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      showToast({
        type: 'info',
        title: 'Authentication Required',
        message: 'Please log in to manage your client profile.',
      });
      navigate('/login?redirect=/profile');
    }
  }, [isAuthenticated, authLoading, navigate, showToast]);

  // Sync user data to form
  useEffect(() => {
    if (user) {
      setProfileForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: user.phone || '',
        address: user.address || '',
        city: user.city || '',
      });
    }
  }, [user]);

  // Load recent orders
  useEffect(() => {
    if (isAuthenticated) {
      setOrdersLoading(true);
      ordersAPI
        .getMyOrders()
        .then((res) => {
          if (res.orders) {
            setRecentOrders(res.orders.slice(0, 3));
          }
        })
        .catch((err) => {
          console.warn('Could not fetch user orders:', err);
        })
        .finally(() => {
          setOrdersLoading(false);
        });
    }
  }, [isAuthenticated]);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingProfile(true);
    try {
      await updateProfile(profileForm);
      showToast({
        type: 'success',
        title: 'Profile Updated',
        message: 'Your personal atelier details have been updated.',
      });
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Update Failed',
        message: err?.response?.data?.message || 'Could not update profile.',
      });
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast({
        type: 'error',
        title: 'Password Mismatch',
        message: 'New password and confirmation do not match.',
      });
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      showToast({
        type: 'error',
        title: 'Password Too Short',
        message: 'Password must be at least 6 characters long.',
      });
      return;
    }

    setIsUpdatingPassword(true);
    try {
      await updatePassword(passwordForm.currentPassword, passwordForm.newPassword);
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      showToast({
        type: 'success',
        title: 'Password Changed',
        message: 'Your account security credentials have been updated.',
      });
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Password Change Failed',
        message: err?.response?.data?.message || 'Current password incorrect.',
      });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#C5A46D]" />
      </div>
    );
  }

  return (
    <div className="bg-[#F8F8F8] py-8 sm:py-12 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: 'Client Profile' }]} />

        {/* Header Banner */}
        <div className="mt-4 mb-8 bg-white p-6 sm:p-8 border border-[#E5E5E5] flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-[#111111] text-[#C5A46D] font-bold text-xl flex items-center justify-center rounded-full border-2 border-[#C5A46D] uppercase">
              {user.firstName.charAt(0)}
              {user.lastName.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#111111]">
                  {user.firstName} {user.lastName}
                </h1>
                <span className="text-[10px] bg-[#111111] text-white px-2 py-0.5 uppercase tracking-wider font-semibold">
                  {user.role.replace('_', ' ')}
                </span>
              </div>
              <p className="text-xs text-[#767676] mt-0.5 flex items-center gap-2">
                <span>{user.email}</span>
                <span>•</span>
                <span>{user.phone}</span>
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="self-start md:self-auto px-4 py-2 text-xs border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white transition-colors uppercase tracking-wider font-semibold"
          >
            Sign Out
          </button>
        </div>

        {/* Main Grid: Tabs Sidebar + Content */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Navigation Sidebar */}
          <div className="md:col-span-4 lg:col-span-3 bg-white border border-[#E5E5E5] shadow-xs divide-y divide-[#F0F0F0]">
            <button
              onClick={() => setActiveTab('personal')}
              className={`w-full flex items-center gap-3 px-5 py-4 text-xs font-semibold tracking-wider uppercase transition-colors text-left ${
                activeTab === 'personal'
                  ? 'bg-[#111111] text-white'
                  : 'text-[#333333] hover:bg-[#F8F8F8]'
              }`}
            >
              <UserIcon className="w-4 h-4 text-[#C5A46D]" />
              <span>Personal Details</span>
            </button>

            <button
              onClick={() => setActiveTab('security')}
              className={`w-full flex items-center gap-3 px-5 py-4 text-xs font-semibold tracking-wider uppercase transition-colors text-left ${
                activeTab === 'security'
                  ? 'bg-[#111111] text-white'
                  : 'text-[#333333] hover:bg-[#F8F8F8]'
              }`}
            >
              <Lock className="w-4 h-4 text-[#C5A46D]" />
              <span>Account Security</span>
            </button>

            <button
              onClick={() => setActiveTab('wishlist')}
              className={`w-full flex items-center justify-between px-5 py-4 text-xs font-semibold tracking-wider uppercase transition-colors text-left ${
                activeTab === 'wishlist'
                  ? 'bg-[#111111] text-white'
                  : 'text-[#333333] hover:bg-[#F8F8F8]'
              }`}
            >
              <span className="flex items-center gap-3">
                <Heart className="w-4 h-4 text-red-500" />
                <span>Curated Wishlist</span>
              </span>
              <span className="text-[10px] px-2 py-0.5 bg-[#F8F8F8] text-[#111111] border border-[#E5E5E5] rounded-full">
                {favoriteProducts.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('orders')}
              className={`w-full flex items-center justify-between px-5 py-4 text-xs font-semibold tracking-wider uppercase transition-colors text-left ${
                activeTab === 'orders'
                  ? 'bg-[#111111] text-white'
                  : 'text-[#333333] hover:bg-[#F8F8F8]'
              }`}
            >
              <span className="flex items-center gap-3">
                <Package className="w-4 h-4 text-[#C5A46D]" />
                <span>Orders & Tracking</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Tab Content Panes */}
          <div className="md:col-span-8 lg:col-span-9">
            {/* TAB 1: Personal Details */}
            {activeTab === 'personal' && (
              <div className="bg-white p-6 sm:p-8 border border-[#E5E5E5] shadow-xs">
                <div className="pb-4 mb-6 border-b border-[#F0F0F0]">
                  <h2 className="font-serif text-xl font-bold text-[#111111]">
                    Personal Atelier Details
                  </h2>
                  <p className="text-xs text-[#767676] mt-0.5">
                    Update your delivery address and contact credentials for seamless checkout.
                  </p>
                </div>

                <form onSubmit={handleProfileSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#767676] mb-1 font-semibold">
                        First Name
                      </label>
                      <input
                        type="text"
                        value={profileForm.firstName}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, firstName: e.target.value })
                        }
                        className="w-full text-xs p-3 bg-white border border-[#E5E5E5] focus:border-[#111111] outline-hidden font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#767676] mb-1 font-semibold">
                        Last Name
                      </label>
                      <input
                        type="text"
                        value={profileForm.lastName}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, lastName: e.target.value })
                        }
                        className="w-full text-xs p-3 bg-white border border-[#E5E5E5] focus:border-[#111111] outline-hidden font-medium"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#767676] mb-1 font-semibold">
                        Email Address (Immutable)
                      </label>
                      <input
                        type="email"
                        disabled
                        value={user.email}
                        className="w-full text-xs p-3 bg-[#F8F8F8] border border-[#E5E5E5] text-[#767676] outline-hidden cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#767676] mb-1 font-semibold">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={profileForm.phone}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, phone: e.target.value })
                        }
                        className="w-full text-xs p-3 bg-white border border-[#E5E5E5] focus:border-[#111111] outline-hidden font-medium"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] uppercase tracking-wider text-[#767676] mb-1 font-semibold">
                        Delivery Street Address
                      </label>
                      <input
                        type="text"
                        value={profileForm.address}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, address: e.target.value })
                        }
                        placeholder="e.g. Amir Temur 45, Apt 12"
                        className="w-full text-xs p-3 bg-white border border-[#E5E5E5] focus:border-[#111111] outline-hidden font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#767676] mb-1 font-semibold">
                        City
                      </label>
                      <input
                        type="text"
                        value={profileForm.city}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, city: e.target.value })
                        }
                        placeholder="Tashkent"
                        className="w-full text-xs p-3 bg-white border border-[#E5E5E5] focus:border-[#111111] outline-hidden font-medium"
                      />
                    </div>
                  </div>

                  <div className="pt-4 flex justify-end">
                    <button
                      type="submit"
                      disabled={isUpdatingProfile}
                      className="px-6 py-3 bg-[#111111] hover:bg-[#222222] disabled:bg-[#767676] text-white text-xs font-semibold uppercase tracking-widest transition-colors flex items-center gap-2"
                    >
                      {isUpdatingProfile ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C5A46D]" />
                          <span>Saving Changes...</span>
                        </>
                      ) : (
                        <span>Save Profile Details</span>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* TAB 2: Security & Password */}
            {activeTab === 'security' && (
              <div className="bg-white p-6 sm:p-8 border border-[#E5E5E5] shadow-xs">
                <div className="pb-4 mb-6 border-b border-[#F0F0F0]">
                  <h2 className="font-serif text-xl font-bold text-[#111111]">
                    Account Security & Password
                  </h2>
                  <p className="text-xs text-[#767676] mt-0.5">
                    Update your client password to keep your atelier orders and transactions secure.
                  </p>
                </div>

                <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-md">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#767676] mb-1 font-semibold">
                      Current Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={passwordForm.currentPassword}
                      onChange={(e) =>
                        setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                      }
                      className="w-full text-xs p-3 bg-white border border-[#E5E5E5] focus:border-[#111111] outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#767676] mb-1 font-semibold">
                      New Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                      }
                      className="w-full text-xs p-3 bg-white border border-[#E5E5E5] focus:border-[#111111] outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#767676] mb-1 font-semibold">
                      Confirm New Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={passwordForm.confirmPassword}
                      onChange={(e) =>
                        setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                      }
                      className="w-full text-xs p-3 bg-white border border-[#E5E5E5] focus:border-[#111111] outline-hidden"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isUpdatingPassword}
                      className="px-6 py-3 bg-[#111111] hover:bg-[#222222] disabled:bg-[#767676] text-white text-xs font-semibold uppercase tracking-widest transition-colors flex items-center gap-2"
                    >
                      {isUpdatingPassword ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C5A46D]" />
                          <span>Updating Password...</span>
                        </>
                      ) : (
                        <span>Update Password</span>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* TAB 3: Curated Wishlist Preview */}
            {activeTab === 'wishlist' && (
              <div className="bg-white p-6 sm:p-8 border border-[#E5E5E5] shadow-xs">
                <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#F0F0F0]">
                  <div>
                    <h2 className="font-serif text-xl font-bold text-[#111111]">
                      Curated Wishlist ({favoriteProducts.length})
                    </h2>
                    <p className="text-xs text-[#767676] mt-0.5">
                      Your saved luxury pieces and seasonal selections.
                    </p>
                  </div>
                  <Link
                    to="/favorites"
                    className="text-xs font-semibold text-[#111111] hover:text-[#C5A46D] uppercase tracking-wider underline flex items-center gap-1"
                  >
                    <span>Full Wishlist</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>

                {favoriteProducts.length === 0 ? (
                  <div className="py-12 text-center text-[#767676] text-xs">
                    <Heart className="w-8 h-8 mx-auto mb-2 text-[#E5E5E5]" />
                    <p>You have not saved any items to your wishlist yet.</p>
                    <Link
                      to="/catalog"
                      className="mt-4 inline-block px-5 py-2.5 bg-[#111111] text-white text-xs uppercase tracking-wider font-semibold"
                    >
                      Explore Catalog
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {favoriteProducts.map((product: Product) => (
                      <div
                        key={product._id}
                        className="border border-[#E5E5E5] p-3 flex flex-col justify-between group"
                      >
                        <div>
                          <div className="aspect-[3/4] overflow-hidden bg-stone-100 mb-2">
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                          <p className="text-[10px] uppercase tracking-wider text-[#767676]">
                            {product.brand}
                          </p>
                          <Link
                            to={`/product/${product.slug}`}
                            className="text-xs font-semibold text-[#111111] hover:text-[#C5A46D] transition-colors line-clamp-1"
                          >
                            {product.name}
                          </Link>
                          <p className="text-xs font-bold text-[#111111] mt-1">
                            {formatCurrency(product.discountPrice || product.price)}
                          </p>
                        </div>

                        <div className="mt-3 pt-2 border-t border-[#F0F0F0] flex items-center justify-between">
                          <Link
                            to={`/product/${product.slug}`}
                            className="text-[11px] font-semibold uppercase text-[#111111] hover:text-[#C5A46D] tracking-wider"
                          >
                            View Piece
                          </Link>
                          <button
                            onClick={() => toggleFavorite(product)}
                            className="text-[11px] text-red-600 hover:text-red-800"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: Recent Orders */}
            {activeTab === 'orders' && (
              <div className="bg-white p-6 sm:p-8 border border-[#E5E5E5] shadow-xs">
                <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#F0F0F0]">
                  <div>
                    <h2 className="font-serif text-xl font-bold text-[#111111]">
                      Recent Orders
                    </h2>
                    <p className="text-xs text-[#767676] mt-0.5">
                      Review order dispatch statuses, salon pickups, and order history.
                    </p>
                  </div>
                  <Link
                    to="/orders"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111] hover:text-[#C5A46D] uppercase tracking-wider underline"
                  >
                    <span>View All Orders</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {ordersLoading ? (
                  <div className="py-12 flex justify-center">
                    <Loader2 className="w-6 h-6 animate-spin text-[#C5A46D]" />
                  </div>
                ) : recentOrders.length === 0 ? (
                  <div className="py-12 text-center text-[#767676] text-xs">
                    <Package className="w-8 h-8 mx-auto mb-2 text-[#E5E5E5]" />
                    <p>You have not placed any orders yet.</p>
                    <Link
                      to="/catalog"
                      className="mt-4 inline-block px-5 py-2.5 bg-[#111111] text-white text-xs uppercase tracking-wider font-semibold"
                    >
                      Start Shopping
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentOrders.map((ord) => (
                      <div
                        key={ord._id}
                        className="p-4 border border-[#E5E5E5] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-xs text-[#111111]">
                              #{ord.orderNumber}
                            </span>
                            <span
                              className={`text-[9px] uppercase tracking-wider font-bold px-2 py-0.5 ${
                                ord.orderStatus === 'Delivered'
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                  : ord.orderStatus === 'Cancelled'
                                  ? 'bg-rose-50 text-rose-800 border border-rose-200'
                                  : 'bg-amber-50 text-amber-800 border border-amber-200'
                              }`}
                            >
                              {ord.orderStatus}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#767676] mt-1">
                            {formatDate(ord.createdAt)} • {ord.items.length} item(s) •{' '}
                            <span className="capitalize">{ord.deliveryMethod}</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                          <span className="font-bold text-xs text-[#111111]">
                            {formatCurrency(ord.totalPrice)}
                          </span>
                          <Link
                            to="/orders"
                            className="px-3 py-1.5 text-[11px] bg-[#111111] text-white uppercase tracking-wider font-semibold hover:bg-[#222222] transition-colors"
                          >
                            Details
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
