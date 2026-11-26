import React, { useState, useEffect } from 'react';
import { Settings, Shield, User as UserIcon, Save, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { settingsAPI } from '../../services/api';

export const AdminSettingsPage: React.FC = () => {
  const { user, updateProfile, updatePassword } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [savingStore, setSavingStore] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPass, setSavingPass] = useState(false);

  const [storeForm, setStoreForm] = useState({
    storeName: 'STYLESTORE',
    logo: '',
    phone: '+998 71 200 11 22',
    email: 'concierge@stylestore.uz',
    address: 'Amir Temur Avenue 45, Tashkent',
    deliveryFee: '15',
    freeDeliveryThreshold: '200',
  });

  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
  });

  const [passForm, setPassForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    settingsAPI
      .get()
      .then((res) => {
        if (res.settings) {
          setStoreForm({
            storeName: res.settings.storeName || 'STYLESTORE',
            logo: res.settings.logo || '',
            phone: res.settings.phone || '',
            email: res.settings.email || '',
            address: res.settings.address || '',
            deliveryFee: String(res.settings.deliveryFee ?? 15),
            freeDeliveryThreshold: String(res.settings.freeDeliveryThreshold ?? 200),
          });
        }
      })
      .catch(() => {
        showToast({ type: 'error', title: 'Error', message: 'Failed to load store settings.' });
      })
      .finally(() => setLoading(false));
  }, [showToast]);

  const handleSaveStore = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingStore(true);
    try {
      await settingsAPI.update({
        storeName: storeForm.storeName.trim(),
        logo: storeForm.logo.trim(),
        phone: storeForm.phone.trim(),
        email: storeForm.email.trim(),
        address: storeForm.address.trim(),
        deliveryFee: Number(storeForm.deliveryFee),
        freeDeliveryThreshold: Number(storeForm.freeDeliveryThreshold),
      });
      showToast({
        type: 'success',
        title: 'Store Settings Saved',
        message: 'Delivery rules and storefront metadata updated globally.',
      });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message || 'Save failed.';
      showToast({ type: 'error', title: 'Error', message: msg });
    } finally {
      setSavingStore(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile(profileForm);
      showToast({ type: 'success', title: 'Profile Updated', message: 'Administrator details saved.' });
    } catch {
      showToast({ type: 'error', title: 'Error', message: 'Could not update profile.' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passForm.newPassword !== passForm.confirmPassword) {
      showToast({ type: 'error', title: 'Mismatch', message: 'New passwords do not match.' });
      return;
    }
    setSavingPass(true);
    try {
      await updatePassword(passForm.currentPassword, passForm.newPassword);
      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast({ type: 'success', title: 'Password Updated', message: 'Security credentials updated.' });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message || 'Incorrect password.';
      showToast({ type: 'error', title: 'Error', message: msg });
    } finally {
      setSavingPass(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#C5A46D]" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block mb-1">
          Enterprise Configuration
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#111111]">
          Global Store Settings
        </h1>
      </div>

      {/* Store Settings Form */}
      <div className="bg-white border border-[#E5E5E5] p-6 shadow-2xs">
        <div className="flex items-center gap-2.5 pb-4 mb-6 border-b border-[#F0F0F0]">
          <Settings className="w-5 h-5 text-[#C5A46D]" />
          <div>
            <h2 className="font-serif text-lg font-bold text-[#111111]">Storefront & Logistics Rules</h2>
            <p className="text-xs text-[#767676]">
              Controls checkout delivery charges, contact channels, and corporate identity.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveStore} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-[#111111] mb-1">Store Brand Name *</label>
              <input
                type="text"
                required
                value={storeForm.storeName}
                onChange={(e) => setStoreForm({ ...storeForm, storeName: e.target.value })}
                className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#111111] mb-1">Logo Image URL (Optional)</label>
              <input
                type="url"
                value={storeForm.logo}
                onChange={(e) => setStoreForm({ ...storeForm, logo: e.target.value })}
                placeholder="https://..."
                className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#111111] mb-1">Primary Concierge Phone *</label>
              <input
                type="text"
                required
                value={storeForm.phone}
                onChange={(e) => setStoreForm({ ...storeForm, phone: e.target.value })}
                className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#111111] mb-1">Support Email</label>
              <input
                type="email"
                value={storeForm.email}
                onChange={(e) => setStoreForm({ ...storeForm, email: e.target.value })}
                className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#111111] mb-1">Headquarters Address *</label>
            <input
              type="text"
              required
              value={storeForm.address}
              onChange={(e) => setStoreForm({ ...storeForm, address: e.target.value })}
              className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-[#111111] mb-1">Standard Courier Delivery Fee ($ USD) *</label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={storeForm.deliveryFee}
                onChange={(e) => setStoreForm({ ...storeForm, deliveryFee: e.target.value })}
                className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#111111] mb-1">
                Free Delivery Threshold ($ USD, 0 = disabled) *
              </label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={storeForm.freeDeliveryThreshold}
                onChange={(e) => setStoreForm({ ...storeForm, freeDeliveryThreshold: e.target.value })}
                className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden font-mono"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={savingStore}
              className="px-6 py-3 bg-[#111111] hover:bg-black text-white font-semibold uppercase tracking-wider flex items-center gap-2 disabled:opacity-50"
            >
              {savingStore ? <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C5A46D]" /> : <Save className="w-3.5 h-3.5 text-[#C5A46D]" />}
              <span>Save Store Settings</span>
            </button>
          </div>
        </form>
      </div>

      {/* Admin Account Profile & Security */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E5E5E5] p-6 shadow-2xs">
          <div className="flex items-center gap-2 pb-4 mb-5 border-b border-[#F0F0F0]">
            <UserIcon className="w-4 h-4 text-[#C5A46D]" />
            <h2 className="font-serif text-lg font-bold text-[#111111]">Admin Profile</h2>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-[#111111] mb-1">First Name</label>
                <input
                  type="text"
                  value={profileForm.firstName}
                  onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                  className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#111111] mb-1">Last Name</label>
                <input
                  type="text"
                  value={profileForm.lastName}
                  onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                  className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
                />
              </div>
            </div>
            <div>
              <label className="block font-semibold text-[#111111] mb-1">Phone</label>
              <input
                type="tel"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
              />
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-2.5 bg-[#111111] text-white font-semibold uppercase tracking-wider"
            >
              {savingProfile ? 'Saving...' : 'Update Profile'}
            </button>
          </form>
        </div>

        <div className="bg-white border border-[#E5E5E5] p-6 shadow-2xs">
          <div className="flex items-center gap-2 pb-4 mb-5 border-b border-[#F0F0F0]">
            <Shield className="w-4 h-4 text-[#C5A46D]" />
            <h2 className="font-serif text-lg font-bold text-[#111111]">Change Admin Password</h2>
          </div>

          <form onSubmit={handleSavePassword} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-[#111111] mb-1">Current Password *</label>
              <input
                type="password"
                required
                value={passForm.currentPassword}
                onChange={(e) => setPassForm({ ...passForm, currentPassword: e.target.value })}
                className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#111111] mb-1">New Password *</label>
              <input
                type="password"
                required
                value={passForm.newPassword}
                onChange={(e) => setPassForm({ ...passForm, newPassword: e.target.value })}
                className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#111111] mb-1">Confirm New Password *</label>
              <input
                type="password"
                required
                value={passForm.confirmPassword}
                onChange={(e) => setPassForm({ ...passForm, confirmPassword: e.target.value })}
                className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
              />
            </div>
            <button
              type="submit"
              disabled={savingPass}
              className="px-5 py-2.5 bg-[#111111] text-white font-semibold uppercase tracking-wider"
            >
              {savingPass ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
