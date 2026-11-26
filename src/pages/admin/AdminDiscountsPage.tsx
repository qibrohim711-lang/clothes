import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2, Percent, Calendar, X, Loader2, Power } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { discountsAPI, productsAPI } from '../../services/api';
import { DiscountCampaign, Product } from '../../types';
import { formatDate } from '../../utils/formatters';

export const AdminDiscountsPage: React.FC = () => {
  const { showToast } = useToast();

  const [discounts, setDiscounts] = useState<DiscountCampaign[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDiscount, setEditingDiscount] = useState<DiscountCampaign | null>(null);
  const [saving, setSaving] = useState(false);

  const [formState, setFormState] = useState<{
    title: string;
    type: 'percentage' | 'fixed';
    value: string;
    productIds: string[];
    startDate: string;
    endDate: string;
    isActive: boolean;
  }>({
    title: '',
    type: 'percentage',
    value: '15',
    productIds: [],
    startDate: '',
    endDate: '',
    isActive: true,
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [discRes, prodRes] = await Promise.all([
        discountsAPI.getAll(),
        productsAPI.getAll({ limit: 100 }),
      ]);
      setDiscounts(discRes.discounts || []);
      setProducts(prodRes.products || []);
    } catch {
      showToast({ type: 'error', title: 'Error', message: 'Failed to load discount campaigns.' });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toDateInput = (iso?: string) => {
    if (!iso) return new Date().toISOString().split('T')[0];
    return new Date(iso).toISOString().split('T')[0];
  };

  const openCreateModal = () => {
    const today = new Date();
    const nextTwoWeeks = new Date(today.getTime() + 14 * 86400000);
    setEditingDiscount(null);
    setFormState({
      title: '',
      type: 'percentage',
      value: '15',
      productIds: [],
      startDate: toDateInput(today.toISOString()),
      endDate: toDateInput(nextTwoWeeks.toISOString()),
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (disc: DiscountCampaign) => {
    setEditingDiscount(disc);
    setFormState({
      title: disc.title,
      type: disc.type,
      value: String(disc.value),
      productIds: (disc.productIds || []).map((p) => p._id),
      startDate: toDateInput(disc.startDate),
      endDate: toDateInput(disc.endDate),
      isActive: disc.isActive,
    });
    setIsModalOpen(true);
  };

  const handleToggleProductSelection = (pid: string) => {
    setFormState((prev) => ({
      ...prev,
      productIds: prev.productIds.includes(pid)
        ? prev.productIds.filter((id) => id !== pid)
        : [...prev.productIds, pid],
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      title: formState.title.trim(),
      type: formState.type,
      value: Number(formState.value),
      productIds: formState.productIds,
      startDate: new Date(formState.startDate).toISOString(),
      endDate: new Date(`${formState.endDate}T23:59:59`).toISOString(),
      isActive: formState.isActive,
    };

    try {
      if (editingDiscount) {
        await discountsAPI.update(editingDiscount._id, payload);
        showToast({ type: 'success', title: 'Discount Updated', message: payload.title });
      } else {
        await discountsAPI.create(payload);
        showToast({ type: 'success', title: 'Discount Created', message: `${payload.title} is automated.` });
      }
      setIsModalOpen(false);
      await loadData();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message || 'Save failed.';
      showToast({ type: 'error', title: 'Error', message: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (disc: DiscountCampaign) => {
    try {
      await discountsAPI.update(disc._id, { isActive: !disc.isActive });
      showToast({ type: 'success', title: disc.isActive ? 'Paused' : 'Activated', message: disc.title });
      await loadData();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message || 'Toggle denied.';
      showToast({ type: 'error', title: 'Error', message: msg });
    }
  };

  const handleDelete = async (disc: DiscountCampaign) => {
    if (!window.confirm(`Delete promotion "${disc.title}"?`)) return;
    try {
      await discountsAPI.delete(disc._id);
      showToast({ type: 'info', title: 'Deleted', message: disc.title });
      await loadData();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message || 'Delete denied.';
      showToast({ type: 'error', title: 'Error', message: msg });
    }
  };

  const STATUS_STYLE: Record<string, string> = {
    Active: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    Scheduled: 'bg-blue-50 text-blue-800 border-blue-200',
    Expired: 'bg-neutral-100 text-neutral-600 border-neutral-300',
    Inactive: 'bg-amber-50 text-amber-800 border-amber-200',
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block mb-1">
            Automated Pricing Rules
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#111111]">
            Discounts & Promotions ({discounts.length})
          </h1>
          <p className="text-xs text-[#767676] mt-0.5">
            Active campaigns within Start/End dates automatically discount storefront & checkout prices.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#111111] hover:bg-black text-white text-xs font-semibold uppercase tracking-wider self-start"
        >
          <Plus className="w-4 h-4 text-[#C5A46D]" />
          <span>Create Campaign</span>
        </button>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center bg-white border border-[#E5E5E5]">
          <Loader2 className="w-7 h-7 animate-spin text-[#C5A46D]" />
        </div>
      ) : discounts.length === 0 ? (
        <div className="py-16 text-center bg-white border border-[#E5E5E5] text-xs text-[#767676]">
          <Percent className="w-10 h-10 mx-auto mb-2 text-[#E5E5E5]" />
          <p>No promotional discount campaigns configured yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {discounts.map((disc) => {
            const statusLabel = disc.computedStatus || 'Active';
            const badgeCss = STATUS_STYLE[statusLabel] || STATUS_STYLE.Inactive;

            return (
              <div
                key={disc._id}
                className="bg-white border border-[#E5E5E5] shadow-2xs flex flex-col justify-between"
              >
                <div className="p-6 space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className={`px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider border ${badgeCss}`}>
                      {statusLabel}
                    </span>
                    <span className="font-serif text-2xl font-bold text-[#C5A46D]">
                      {disc.type === 'percentage' ? `-${disc.value}%` : `-$${disc.value}`}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-serif text-lg font-bold text-[#111111]">{disc.title}</h3>
                    <p className="text-[11px] text-[#767676] mt-1">
                      Scope:{' '}
                      {disc.productIds && disc.productIds.length > 0
                        ? `${disc.productIds.length} Selected Piece(s)`
                        : 'Storewide Catalog'}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#F0F0F0] text-xs text-[#333333] space-y-1">
                    <p className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-[#C5A46D]" />
                      <span>
                        {formatDate(disc.startDate)} → {formatDate(disc.endDate)}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3 border-t border-[#F0F0F0] bg-[#FAFAFA] flex items-center justify-between text-xs">
                  <button
                    onClick={() => handleToggleActive(disc)}
                    className="inline-flex items-center gap-1 font-semibold text-[#111111] hover:text-[#C5A46D]"
                  >
                    <Power className="w-3.5 h-3.5 text-[#C5A46D]" />
                    <span>{disc.isActive ? 'Pause' : 'Enable'}</span>
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => openEditModal(disc)}
                      className="p-1.5 border border-[#E5E5E5] bg-white hover:border-[#111111]"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(disc)}
                      className="p-1.5 border border-red-200 bg-white text-red-600 hover:bg-red-50"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#111111]/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white max-w-lg w-full max-h-[90vh] overflow-y-auto border border-[#E5E5E5] shadow-2xl">
            <div className="px-6 py-4 border-b border-[#E5E5E5] flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold text-[#111111]">
                {editingDiscount ? 'Edit Discount Campaign' : 'New Discount Campaign'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-[#767676] hover:text-[#111111]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#111111] mb-1">Campaign Title *</label>
                <input
                  type="text"
                  required
                  value={formState.title}
                  onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                  placeholder="e.g. Winter VIP Preview Sale"
                  className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#111111] mb-1">Discount Type</label>
                  <select
                    value={formState.type}
                    onChange={(e) => setFormState({ ...formState, type: e.target.value as 'percentage' | 'fixed' })}
                    className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount ($ USD)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#111111] mb-1">Value *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    max={formState.type === 'percentage' ? 95 : 10000}
                    value={formState.value}
                    onChange={(e) => setFormState({ ...formState, value: e.target.value })}
                    className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#111111] mb-1">Start Date *</label>
                  <input
                    type="date"
                    required
                    value={formState.startDate}
                    onChange={(e) => setFormState({ ...formState, startDate: e.target.value })}
                    className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#111111] mb-1">End Date *</label>
                  <input
                    type="date"
                    required
                    value={formState.endDate}
                    onChange={(e) => setFormState({ ...formState, endDate: e.target.value })}
                    className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-[#111111]">
                    Applicable Products ({formState.productIds.length === 0 ? 'All Storewide' : `${formState.productIds.length} selected`})
                  </label>
                  {formState.productIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setFormState({ ...formState, productIds: [] })}
                      className="text-[11px] text-[#C5A46D] hover:underline"
                    >
                      Clear (Apply Storewide)
                    </button>
                  )}
                </div>
                <div className="max-h-40 overflow-y-auto border border-[#E5E5E5] bg-[#F8F8F8] p-2 space-y-1">
                  {products.map((p) => (
                    <label key={p._id} className="flex items-center gap-2 p-1 hover:bg-white cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formState.productIds.includes(p._id)}
                        onChange={() => handleToggleProductSelection(p._id)}
                      />
                      <span className="truncate flex-1">{p.name}</span>
                      <span className="font-mono text-[10px] text-[#767676]">${p.price}</span>
                    </label>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2 font-medium">
                <input
                  type="checkbox"
                  checked={formState.isActive}
                  onChange={(e) => setFormState({ ...formState, isActive: e.target.checked })}
                />
                <span>Campaign Enabled (Respects automatic Start/End schedule)</span>
              </label>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-[#E5E5E5] font-semibold uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-[#111111] text-white font-semibold uppercase flex items-center gap-2"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C5A46D]" />}
                  <span>Save Campaign</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
