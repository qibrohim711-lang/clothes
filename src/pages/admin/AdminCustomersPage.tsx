import React, { useState, useEffect, useCallback } from 'react';
import { Search, Users, Eye, Power, X, Loader2, Package } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { customersAPI } from '../../services/api';
import { AdminCustomer, Order } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';

export const AdminCustomersPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // History Modal State
  const [selectedCustomer, setSelectedCustomer] = useState<AdminCustomer | null>(null);
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await customersAPI.getAll({
        limit: 100,
        ...(searchQuery.trim() ? { search: searchQuery.trim() } : {}),
      });
      setCustomers(res.customers || []);
    } catch {
      showToast({ type: 'error', title: 'Load Error', message: 'Could not load customer directory.' });
    } finally {
      setLoading(false);
    }
  }, [searchQuery, showToast]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const openCustomerHistory = async (cust: AdminCustomer) => {
    setSelectedCustomer(cust);
    setLoadingDetails(true);
    try {
      const res = await customersAPI.getById(cust._id);
      setSelectedCustomer(res.customer);
      setCustomerOrders(res.orders || []);
    } catch {
      showToast({ type: 'error', title: 'Error', message: 'Could not load customer order history.' });
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleToggleStatus = async (cust: AdminCustomer, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await customersAPI.update(cust._id, { isActive: !cust.isActive });
      showToast({
        type: 'success',
        title: cust.isActive ? 'Client Deactivated' : 'Client Activated',
        message: `${cust.firstName} ${cust.lastName}`,
      });
      await loadCustomers();
    } catch {
      showToast({ type: 'error', title: 'Permission Denied', message: 'Only Super Admin can modify clients.' });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block mb-1">
            Client Directory
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#111111]">
            Customers ({customers.length})
          </h1>
        </div>
      </div>

      {/* Search Toolbar */}
      <div className="bg-white border border-[#E5E5E5] p-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#767676] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by first name, last name, email, or phone..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-[#F8F8F8] border border-[#E5E5E5] focus:border-[#111111] outline-hidden"
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white border border-[#E5E5E5] shadow-2xs overflow-x-auto">
        {loading ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-7 h-7 animate-spin text-[#C5A46D]" />
          </div>
        ) : customers.length === 0 ? (
          <div className="py-16 text-center text-xs text-[#767676]">
            <Users className="w-10 h-10 mx-auto mb-2 text-[#E5E5E5]" />
            <p>No customers found matching your search.</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8F8F8] border-b border-[#E5E5E5] text-[10px] uppercase tracking-wider text-[#767676]">
                <th className="py-3 px-4 font-bold">Client Name</th>
                <th className="py-3 px-4 font-bold">Contact</th>
                <th className="py-3 px-4 font-bold">Registered</th>
                <th className="py-3 px-4 font-bold text-center">Orders Count</th>
                <th className="py-3 px-4 font-bold text-right">Total Spent</th>
                <th className="py-3 px-4 font-bold text-center">Status</th>
                <th className="py-3 px-4 font-bold text-right">History</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F0F0]">
              {customers.map((cust) => (
                <tr
                  key={cust._id}
                  onClick={() => openCustomerHistory(cust)}
                  className="hover:bg-[#FAFAFA] cursor-pointer transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#111111] text-[#C5A46D] font-bold text-[11px] flex items-center justify-center uppercase">
                        {cust.firstName.charAt(0)}
                        {cust.lastName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-[#111111]">
                          {cust.firstName} {cust.lastName}
                        </p>
                        <p className="text-[10px] text-[#767676]">{cust.city || 'Tashkent'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <p className="text-[#111111]">{cust.email}</p>
                    <p className="text-[11px] text-[#767676] font-mono">{cust.phone}</p>
                  </td>
                  <td className="py-3 px-4 text-[#767676]">
                    {cust.createdAt ? formatDate(cust.createdAt) : '—'}
                  </td>
                  <td className="py-3 px-4 text-center font-mono font-bold">{cust.ordersCount}</td>
                  <td className="py-3 px-4 text-right font-serif font-bold text-[#111111]">
                    {formatCurrency(cust.totalSpent)}
                  </td>
                  <td className="py-3 px-4 text-center">
                    {user?.role === 'super_admin' ? (
                      <button
                        onClick={(e) => handleToggleStatus(cust, e)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase border ${
                          cust.isActive
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-neutral-100 text-neutral-600 border-neutral-300'
                        }`}
                      >
                        <Power className="w-3 h-3" />
                        <span>{cust.isActive ? 'Active' : 'Inactive'}</span>
                      </button>
                    ) : (
                      <span
                        className={`inline-block px-2 py-0.5 text-[10px] font-bold uppercase border ${
                          cust.isActive
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-neutral-100 text-neutral-600 border-neutral-300'
                        }`}
                      >
                        {cust.isActive ? 'Active' : 'Inactive'}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openCustomerHistory(cust);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#111111] text-white text-[10px] font-semibold uppercase tracking-wider"
                    >
                      <Eye className="w-3 h-3 text-[#C5A46D]" />
                      <span>Orders</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Customer Order History Drawer */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 bg-[#111111]/70 backdrop-blur-xs flex justify-end">
          <div className="bg-white w-full max-w-xl h-full overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-[#111111] text-white px-6 py-4 flex items-center justify-between z-10">
              <div>
                <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block">
                  Client Dossier
                </span>
                <h2 className="font-serif text-lg font-bold">
                  {selectedCustomer.firstName} {selectedCustomer.lastName}
                </h2>
              </div>
              <button
                onClick={() => setSelectedCustomer(null)}
                className="p-1 text-neutral-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 text-xs">
              <div className="grid grid-cols-2 gap-4 bg-[#F8F8F8] border border-[#E5E5E5] p-4">
                <div>
                  <span className="text-[10px] uppercase text-[#767676] font-bold block">Contact</span>
                  <p className="font-semibold text-[#111111] mt-0.5">{selectedCustomer.email}</p>
                  <p className="text-[#333333]">{selectedCustomer.phone}</p>
                  <p className="text-[#767676] mt-1">
                    {selectedCustomer.address || 'No street address'} • {selectedCustomer.city || 'Tashkent'}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase text-[#767676] font-bold block">Lifetime Value</span>
                  <p className="font-serif text-xl font-bold text-[#111111] mt-0.5">
                    {formatCurrency(selectedCustomer.totalSpent)}
                  </p>
                  <p className="text-[#C5A46D] font-semibold">
                    {selectedCustomer.ordersCount} Non-Cancelled Order(s)
                  </p>
                </div>
              </div>

              <div>
                <h3 className="font-serif text-base font-bold text-[#111111] mb-3">
                  Order History ({customerOrders.length})
                </h3>

                {loadingDetails ? (
                  <div className="py-12 flex justify-center">
                    <Loader2 className="w-6 h-6 animate-spin text-[#C5A46D]" />
                  </div>
                ) : customerOrders.length === 0 ? (
                  <div className="py-10 text-center border border-[#E5E5E5] text-[#767676]">
                    <Package className="w-8 h-8 mx-auto mb-2 text-[#E5E5E5]" />
                    <p>No orders found for this customer.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {customerOrders.map((ord) => (
                      <div key={ord._id} className="p-4 border border-[#E5E5E5] space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-[#111111]">#{ord.orderNumber}</span>
                          <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-[#F8F8F8] border border-[#E5E5E5]">
                            {ord.orderStatus}
                          </span>
                        </div>
                        <div className="flex justify-between text-[#767676] text-[11px]">
                          <span>{formatDate(ord.createdAt)}</span>
                          <span>
                            {ord.branchId && typeof ord.branchId === 'object' ? ord.branchId.name : 'Branch'}
                          </span>
                        </div>
                        <div className="pt-2 border-t border-[#F0F0F0] flex justify-between font-semibold text-[#111111]">
                          <span>{ord.items.length} item(s)</span>
                          <span>{formatCurrency(ord.totalPrice)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
