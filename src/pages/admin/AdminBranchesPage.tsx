import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Plus,
  Edit2,
  Power,
  MapPin,
  Phone,
  Clock,
  UserCheck,
  Warehouse,
  X,
  Loader2,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { branchesAPI } from '../../services/api';
import { Branch, BranchManagerSummary } from '../../types';
import { formatCurrency } from '../../utils/formatters';

export const AdminBranchesPage: React.FC = () => {
  const { showToast } = useToast();

  const [branches, setBranches] = useState<Branch[]>([]);
  const [staffList, setStaffList] = useState<BranchManagerSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [saving, setSaving] = useState(false);

  const [formState, setFormState] = useState({
    name: '',
    address: '',
    phone: '',
    workingHours: 'Mon - Sun: 10:00 - 22:00',
    managerId: '',
    isActive: true,
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [branchList, staffRes] = await Promise.all([
        branchesAPI.getAll(true),
        branchesAPI.getStaffManagers(),
      ]);
      setBranches(branchList);
      setStaffList(staffRes.staff || []);
    } catch {
      showToast({ type: 'error', title: 'Error', message: 'Failed to load branches.' });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreateModal = () => {
    setEditingBranch(null);
    setFormState({
      name: '',
      address: '',
      phone: '+998 71 ',
      workingHours: 'Mon - Sun: 10:00 - 22:00',
      managerId: '',
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (branch: Branch) => {
    setEditingBranch(branch);
    const mgrId =
      branch.managerId && typeof branch.managerId === 'object'
        ? branch.managerId._id
        : branch.managerId || '';

    setFormState({
      name: branch.name,
      address: branch.address,
      phone: branch.phone,
      workingHours: branch.workingHours,
      managerId: mgrId,
      isActive: branch.isActive,
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: formState.name.trim(),
      address: formState.address.trim(),
      phone: formState.phone.trim(),
      workingHours: formState.workingHours.trim(),
      managerId: formState.managerId || null,
      isActive: formState.isActive,
    };

    try {
      if (editingBranch) {
        await branchesAPI.update(editingBranch._id, payload);
        showToast({ type: 'success', title: 'Branch Updated', message: payload.name });
      } else {
        await branchesAPI.create(payload);
        showToast({ type: 'success', title: 'Branch Created', message: payload.name });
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

  const handleToggleActive = async (branch: Branch) => {
    try {
      if (branch.isActive) {
        await branchesAPI.delete(branch._id);
        showToast({ type: 'info', title: 'Branch Deactivated', message: branch.name });
      } else {
        await branchesAPI.update(branch._id, { isActive: true });
        showToast({ type: 'success', title: 'Branch Reactivated', message: branch.name });
      }
      await loadData();
    } catch {
      showToast({ type: 'error', title: 'Error', message: 'Failed to toggle branch status.' });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block mb-1">
            Boutique Locations
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#111111]">
            Branches & Salons ({branches.length})
          </h1>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#111111] hover:bg-black text-white text-xs font-semibold uppercase tracking-wider self-start"
        >
          <Plus className="w-4 h-4 text-[#C5A46D]" />
          <span>Add Branch</span>
        </button>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center bg-white border border-[#E5E5E5]">
          <Loader2 className="w-7 h-7 animate-spin text-[#C5A46D]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {branches.map((branch) => {
            const mgrName =
              branch.managerId && typeof branch.managerId === 'object'
                ? `${branch.managerId.firstName} ${branch.managerId.lastName}`
                : 'Unassigned';

            return (
              <div
                key={branch._id}
                className={`bg-white border border-[#E5E5E5] shadow-2xs flex flex-col justify-between ${
                  !branch.isActive ? 'opacity-65' : ''
                }`}
              >
                <div className="p-6 space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 bg-[#111111] text-[#C5A46D] flex items-center justify-center shrink-0">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-serif text-lg font-bold text-[#111111] leading-snug">
                          {branch.name}
                        </h3>
                        <span
                          className={`inline-block mt-1 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider border ${
                            branch.isActive
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-neutral-100 text-neutral-600 border-neutral-300'
                          }`}
                        >
                          {branch.isActive ? 'Operational' : 'Deactivated'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs text-[#333333] pt-2 border-t border-[#F0F0F0]">
                    <p className="flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#C5A46D] shrink-0 mt-0.5" />
                      <span>{branch.address}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" />
                      <span>{branch.phone}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" />
                      <span>{branch.workingHours}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <UserCheck className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" />
                      <span>
                        Manager: <strong className="text-[#111111]">{mgrName}</strong>
                      </span>
                    </p>
                  </div>

                  {/* Sales & Stock Summary */}
                  <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#F0F0F0]">
                    <div className="p-3 bg-[#F8F8F8] border border-[#E5E5E5]">
                      <span className="text-[10px] uppercase tracking-wider text-[#767676] block">
                        Total Sales
                      </span>
                      <span className="font-serif text-base font-bold text-[#111111]">
                        {formatCurrency(branch.totalSales || 0)}
                      </span>
                      <span className="block text-[10px] text-[#767676]">
                        {branch.totalOrders || 0} orders
                      </span>
                    </div>
                    <div className="p-3 bg-[#F8F8F8] border border-[#E5E5E5]">
                      <span className="text-[10px] uppercase tracking-wider text-[#767676] block">
                        Stock Units
                      </span>
                      <span className="font-serif text-base font-bold text-[#111111]">
                        {branch.availableStock ?? branch.totalStock ?? 0}
                      </span>
                      <span className="block text-[10px] text-[#767676]">
                        {branch.reservedStock || 0} reserved
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-5 py-3 border-t border-[#F0F0F0] bg-[#FAFAFA] flex items-center justify-between text-xs">
                  <Link
                    to={`/admin/inventory?branchId=${branch._id}`}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#111111] hover:text-[#C5A46D]"
                  >
                    <Warehouse className="w-3.5 h-3.5 text-[#C5A46D]" />
                    <span>View Inventory</span>
                  </Link>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => openEditModal(branch)}
                      className="p-1.5 border border-[#E5E5E5] bg-white hover:border-[#111111]"
                      title="Edit Branch"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleToggleActive(branch)}
                      className={`p-1.5 border bg-white ${
                        branch.isActive ? 'border-amber-200 text-amber-700 hover:bg-amber-50' : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                      }`}
                      title={branch.isActive ? 'Deactivate Branch' : 'Activate Branch'}
                    >
                      <Power className="w-3.5 h-3.5" />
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
          <div className="bg-white max-w-md w-full border border-[#E5E5E5] shadow-2xl">
            <div className="px-6 py-4 border-b border-[#E5E5E5] flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold text-[#111111]">
                {editingBranch ? 'Edit Branch Salon' : 'Create New Branch'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-[#767676] hover:text-[#111111]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#111111] mb-1">Branch Name *</label>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#111111] mb-1">Address *</label>
                <input
                  type="text"
                  required
                  value={formState.address}
                  onChange={(e) => setFormState({ ...formState, address: e.target.value })}
                  className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#111111] mb-1">Telephone *</label>
                <input
                  type="text"
                  required
                  value={formState.phone}
                  onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                  className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#111111] mb-1">Working Hours *</label>
                <input
                  type="text"
                  required
                  value={formState.workingHours}
                  onChange={(e) => setFormState({ ...formState, workingHours: e.target.value })}
                  className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#111111] mb-1">Assign Manager</label>
                <select
                  value={formState.managerId}
                  onChange={(e) => setFormState({ ...formState, managerId: e.target.value })}
                  className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
                >
                  <option value="">Unassigned</option>
                  {staffList.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.firstName} {s.lastName} ({s.role})
                    </option>
                  ))}
                </select>
              </div>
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
                  <span>Save Branch</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
