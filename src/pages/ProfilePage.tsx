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

  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    address: '',
    city: '',
  });
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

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
        .catch(() => {})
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
    } catch (err: unknown) {
      const errObj = err as { response?: { data?: { message?: string } } };
      showToast({
        type: 'error',
        title: 'Update Failed',
        message: errObj?.response?.data?.message || 'Could not update profile.',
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
    } catch (err: unknown) {
      const errObj = err as { response?: { data?: { message?: string } } };
      showToast({
        type: 'error',
        title: 'Password Change Failed',
        message: errObj?.response?.data?.message || 'Current password incorrect.',
      });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#FAFAFA] dark:bg-[#050505]">
        <Loader2 className="w-8 h-8 animate-spin text-[#0A0A0A] dark:text-white" />
      </div>
    );
  }

  const inputClass =
    'w-full text-xs p-3 rounded-lg bg-[#FAFAFA] dark:bg-[#050505] border border-black/[0.12] dark:border-white/[0.14] focus:border-[#0A0A0A] dark:focus:border-white outline-none font-medium';

  return (
    <div className="bg-[#FAFAFA] dark:bg-[#050505] text-[#0A0A0A] dark:text-white py-8 sm:py-12 min-h-screen transition-colors duration-300">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <Breadcrumbs items={[{ label: 'Client Profile' }]} />

        {/* Header Banner */}
        <div className="mt-4 mb-8 rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] p-6 sm:p-8 border border-black/[0.12] dark:border-white/[0.14] flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] font-bold text-xl flex items-center justify-center uppercase">
              {user.firstName.charAt(0)}
              {user.lastName.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-bold uppercase tracking-[-0.02em]">
                  {user.firstName} {user.lastName}
                </h1>
                <span className="text-[10px] rounded-full bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] px-2.5 py-0.5 uppercase tracking-wider font-semibold">
                  {user.role.replace('_', ' ')}
                </span>
              </div>
              <p className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E] mt-1 flex items-center gap-2">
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
            className="self-start md:self-auto px-5 py-2.5 rounded-lg text-xs border border-black/[0.15] dark:border-white/[0.2] hover:bg-[#0A0A0A] hover:text-white dark:hover:bg-white dark:hover:text-[#050505] transition-colors uppercase tracking-wider font-semibold"
          >
            Sign Out
          </button>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Navigation Sidebar */}
          <div className="md:col-span-4 lg:col-span-3 rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] border border-black/[0.12] dark:border-white/[0.14] overflow-hidden divide-y divide-black/[0.08] dark:divide-white/[0.1]">
            <button
              onClick={() => setActiveTab('personal')}
              className={`w-full flex items-center gap-3 px-5 py-4 text-xs font-semibold tracking-wider uppercase transition-colors text-left ${
                activeTab === 'personal'
                  ? 'bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505]'
                  : 'hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              <UserIcon className="w-4 h-4" />
              <span>Personal Details</span>
            </button>

            <button
              onClick={() => setActiveTab('security')}
              className={`w-full flex items-center gap-3 px-5 py-4 text-xs font-semibold tracking-wider uppercase transition-colors text-left ${
                activeTab === 'security'
                  ? 'bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505]'
                  : 'hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              <Lock className="w-4 h-4" />
              <span>Account Security</span>
            </button>

            <button
              onClick={() => setActiveTab('wishlist')}
              className={`w-full flex items-center justify-between px-5 py-4 text-xs font-semibold tracking-wider uppercase transition-colors text-left ${
                activeTab === 'wishlist'
                  ? 'bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505]'
                  : 'hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              <span className="flex items-center gap-3">
                <Heart className="w-4 h-4" />
                <span>Curated Wishlist</span>
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full backdrop-blur-md bg-white/15 border border-current/20">
                {favoriteProducts.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('orders')}
              className={`w-full flex items-center justify-between px-5 py-4 text-xs font-semibold tracking-wider uppercase transition-colors text-left ${
                activeTab === 'orders'
                  ? 'bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505]'
                  : 'hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              <span className="flex items-center gap-3">
                <Package className="w-4 h-4" />
                <span>Orders &amp; Tracking</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Tab Content Panes */}
          <div className="md:col-span-8 lg:col-span-9">
            {activeTab === 'personal' && (
              <div className="rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] p-6 sm:p-8 border border-black/[0.12] dark:border-white/[0.14]">
                <div className="pb-4 mb-6 border-b border-black/[0.08] dark:border-white/[0.1]">
                  <h2 className="text-xl font-bold uppercase tracking-[-0.02em]">
                    Personal Atelier Details
                  </h2>
                  <p className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E] mt-0.5">
                    Update your delivery address and contact credentials for seamless checkout.
                  </p>
                </div>

                <form onSubmit={handleProfileSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-[#6E6E6E] dark:text-[#8E8E8E] mb-1.5 font-semibold">
                        First Name
                      </label>
                      <input
                        type="text"
                        value={profileForm.firstName}
                        onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-[#6E6E6E] dark:text-[#8E8E8E] mb-1.5 font-semibold">
                        Last Name
                      </label>
                      <input
                        type="text"
                        value={profileForm.lastName}
                        onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-[#6E6E6E] dark:text-[#8E8E8E] mb-1.5 font-semibold">
                        Email Address (Immutable)
                      </label>
                      <input
                        type="email"
                        disabled
                        value={user.email}
                        className={`${inputClass} opacity-60 cursor-not-allowed`}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-[#6E6E6E] dark:text-[#8E8E8E] mb-1.5 font-semibold">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] uppercase tracking-wider text-[#6E6E6E] dark:text-[#8E8E8E] mb-1.5 font-semibold">
                        Delivery Street Address
                      </label>
                      <input
                        type="text"
                        value={profileForm.address}
                        onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                        placeholder="e.g. Amir Temur 45, Apt 12"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-[#6E6E6E] dark:text-[#8E8E8E] mb-1.5 font-semibold">
                        City
                      </label>
                      <input
                        type="text"
                        value={profileForm.city}
                        onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                        placeholder="Tashkent"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="pt-4 flex justify-end">
                    <button
                      type="submit"
                      disabled={isUpdatingProfile}
                      className="px-6 py-3 rounded-lg bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] hover:opacity-85 disabled:opacity-45 text-xs font-bold uppercase tracking-widest transition-opacity flex items-center gap-2"
                    >
                      {isUpdatingProfile ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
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

            {activeTab === 'security' && (
              <div className="rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] p-6 sm:p-8 border border-black/[0.12] dark:border-white/[0.14]">
                <div className="pb-4 mb-6 border-b border-black/[0.08] dark:border-white/[0.1]">
                  <h2 className="text-xl font-bold uppercase tracking-[-0.02em]">
                    Account Security &amp; Password
                  </h2>
                  <p className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E] mt-0.5">
                    Update your client password to keep your atelier orders and transactions secure.
                  </p>
                </div>

                <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-md">
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-[#6E6E6E] dark:text-[#8E8E8E] mb-1.5 font-semibold">
                      Current Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-[#6E6E6E] dark:text-[#8E8E8E] mb-1.5 font-semibold">
                      New Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-[#6E6E6E] dark:text-[#8E8E8E] mb-1.5 font-semibold">
                      Confirm New Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isUpdatingPassword}
                      className="px-6 py-3 rounded-lg bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] hover:opacity-85 disabled:opacity-45 text-xs font-bold uppercase tracking-widest transition-opacity flex items-center gap-2"
                    >
                      {isUpdatingPassword ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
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

            {activeTab === 'wishlist' && (
              <div className="rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] p-6 sm:p-8 border border-black/[0.12] dark:border-white/[0.14]">
                <div className="flex items-center justify-between pb-4 mb-6 border-b border-black/[0.08] dark:border-white/[0.1]">
                  <div>
                    <h2 className="text-xl font-bold uppercase tracking-[-0.02em]">
                      Curated Wishlist ({favoriteProducts.length})
                    </h2>
                    <p className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E] mt-0.5">
                      Your saved luxury pieces and seasonal selections.
                    </p>
                  </div>
                  <Link
                    to="/favorites"
                    className="text-xs font-semibold uppercase tracking-wider underline flex items-center gap-1"
                  >
                    <span>Full Wishlist</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>

                {favoriteProducts.length === 0 ? (
                  <div className="py-12 text-center text-[#6E6E6E] dark:text-[#8E8E8E] text-xs">
                    <Heart className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p>You have not saved any items to your wishlist yet.</p>
                    <Link
                      to="/catalog"
                      className="mt-4 inline-block px-5 py-2.5 rounded-lg bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] text-xs uppercase tracking-wider font-bold"
                    >
                      Explore Catalog
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {favoriteProducts.map((product: Product) => (
                      <div
                        key={product._id}
                        className="rounded-xl bg-[#FAFAFA] dark:bg-[#050505] border border-black/[0.1] dark:border-white/[0.12] p-3 flex flex-col justify-between group"
                      >
                        <div>
                          <div className="aspect-[3/4] rounded-lg overflow-hidden bg-[#F2F2F0] dark:bg-[#111111] mb-2">
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                          <p className="text-[10px] uppercase tracking-wider text-[#6E6E6E] dark:text-[#8E8E8E]">
                            {product.brand}
                          </p>
                          <Link
                            to={`/product/${product.slug}`}
                            className="text-xs font-semibold hover:opacity-75 transition-opacity line-clamp-1"
                          >
                            {product.name}
                          </Link>
                          <p className="text-xs font-bold mt-1 tabular-nums">
                            {formatCurrency(product.discountPrice || product.price)}
                          </p>
                        </div>

                        <div className="mt-3 pt-2 border-t border-black/[0.08] dark:border-white/[0.1] flex items-center justify-between">
                          <Link
                            to={`/product/${product.slug}`}
                            className="text-[11px] font-semibold uppercase tracking-wider hover:underline"
                          >
                            View Piece
                          </Link>
                          <button
                            onClick={() => toggleFavorite(product)}
                            className="text-[11px] text-red-500 hover:underline"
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

            {activeTab === 'orders' && (
              <div className="rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] p-6 sm:p-8 border border-black/[0.12] dark:border-white/[0.14]">
                <div className="flex items-center justify-between pb-4 mb-6 border-b border-black/[0.08] dark:border-white/[0.1]">
                  <div>
                    <h2 className="text-xl font-bold uppercase tracking-[-0.02em]">Recent Orders</h2>
                    <p className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E] mt-0.5">
                      Review order dispatch statuses, salon pickups, and order history.
                    </p>
                  </div>
                  <Link
                    to="/orders"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider underline"
                  >
                    <span>View All Orders</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {ordersLoading ? (
                  <div className="py-12 flex justify-center">
                    <Loader2 className="w-6 h-6 animate-spin" />
                  </div>
                ) : recentOrders.length === 0 ? (
                  <div className="py-12 text-center text-[#6E6E6E] dark:text-[#8E8E8E] text-xs">
                    <Package className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p>You have not placed any orders yet.</p>
                    <Link
                      to="/catalog"
                      className="mt-4 inline-block px-5 py-2.5 rounded-lg bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] text-xs uppercase tracking-wider font-bold"
                    >
                      Start Shopping
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentOrders.map((ord) => (
                      <div
                        key={ord._id}
                        className="p-4 rounded-xl bg-[#FAFAFA] dark:bg-[#050505] border border-black/[0.1] dark:border-white/[0.12] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-xs">#{ord.orderNumber}</span>
                            <span className="text-[9px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full border border-current/20">
                              {ord.orderStatus}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#6E6E6E] dark:text-[#8E8E8E] mt-1">
                            {formatDate(ord.createdAt)} • {ord.items.length} item(s) •{' '}
                            <span className="capitalize">{ord.deliveryMethod}</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                          <span className="font-bold text-xs tabular-nums">
                            {formatCurrency(ord.totalPrice)}
                          </span>
                          <Link
                            to="/orders"
                            className="px-3.5 py-1.5 rounded-lg text-[11px] bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] uppercase tracking-wider font-bold"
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
