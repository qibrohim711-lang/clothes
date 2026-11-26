import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Eye,
  X,
  Loader2,
  ShoppingCart,
  Truck,
  Store,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ordersAPI, branchesAPI } from '../../services/api';
import { Order, OrderStatus, Branch } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';

const STATUS_FLOW: OrderStatus[] = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];

const STATUS_BADGES: Record<string, string> = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Confirmed: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Processing: 'bg-blue-50 text-blue-800 border-blue-200',
  Shipped: 'bg-purple-50 text-purple-800 border-purple-200',
  Delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Cancelled: 'bg-rose-50 text-rose-800 border-rose-200',
};

export const AdminOrdersPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [orders, setOrders] = useState<Order[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalOrders, setTotalOrders] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [branchFilter, setBranchFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Drawer Modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const isBranchAdmin = user?.role === 'branch_admin';

  useEffect(() => {
    branchesAPI.getAll(true).then(setBranches);
  }, []);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await ordersAPI.getAllAdmin({
        page,
        limit: 15,
        ...(statusFilter !== 'all' ? { orderStatus: statusFilter } : {}),
        ...(search ? { search } : {}),
        ...(!isBranchAdmin && branchFilter ? { branchId: branchFilter } : {}),
        ...(startDate ? { startDate } : {}),
        ...(endDate ? { endDate } : {}),
      });
      setOrders(res.orders || []);
      setTotalOrders(res.total || 0);
      setTotalPages(res.totalPages || 1);
    } catch {
      showToast({ type: 'error', title: 'Load Error', message: 'Failed to load orders.' });
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, search, branchFilter, startDate, endDate, isBranchAdmin, showToast]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    setUpdatingStatus(true);
    try {
      const res = await ordersAPI.updateStatus(orderId, newStatus);
      showToast({
        type: 'success',
        title: 'Status Updated',
        message: `Order updated to ${newStatus}.${newStatus === 'Delivered' ? ' Inventory permanently deducted.' : ''}`,
      });
      setSelectedOrder((prev) => (prev ? { ...prev, orderStatus: newStatus, paymentStatus: res.order.paymentStatus } : null));
      await loadOrders();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message || 'Status update failed.';
      showToast({ type: 'error', title: 'Update Blocked', message: msg });
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    if (!window.confirm('Cancel this order and automatically restore reserved inventory?')) return;
    setUpdatingStatus(true);
    try {
      await ordersAPI.cancel(orderId);
      showToast({
        type: 'success',
        title: 'Order Cancelled',
        message: 'Order cancelled and reserved stock released back to availability.',
      });
      setSelectedOrder((prev) => (prev ? { ...prev, orderStatus: 'Cancelled' } : null));
      await loadOrders();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message || 'Cancel failed.';
      showToast({ type: 'error', title: 'Error', message: msg });
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block mb-1">
            Fulfillment & Dispatch
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#111111]">
            Orders Management ({totalOrders})
          </h1>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white border border-[#E5E5E5] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-[#767676] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Order #, Customer Name, Phone..."
            className="w-full pl-9 pr-3 py-2 bg-[#F8F8F8] border border-[#E5E5E5] focus:border-[#111111] outline-hidden"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="px-3 py-2 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
        >
          <option value="all">All Statuses</option>
          {[...STATUS_FLOW, 'Cancelled'].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        {!isBranchAdmin ? (
          <select
            value={branchFilter}
            onChange={(e) => {
              setPage(1);
              setBranchFilter(e.target.value);
            }}
            className="px-3 py-2 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
          >
            <option value="">All Branches</option>
            {branches.map((b) => (
              <option key={b._id} value={b._id}>
                {b.name}
              </option>
            ))}
          </select>
        ) : (
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-3 py-2 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
            title="Start Date"
          />
        )}

        <input
          type="date"
          value={endDate}
          onChange={(e) => {
            setPage(1);
            setEndDate(e.target.value);
          }}
          className="px-3 py-2 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
          title="End Date"
        />
      </div>

      {/* Orders Table */}
      <div className="bg-white border border-[#E5E5E5] shadow-2xs overflow-x-auto">
        {loading ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-7 h-7 animate-spin text-[#C5A46D]" />
          </div>
        ) : orders.length === 0 ? (
          <div className="py-16 text-center text-xs text-[#767676]">
            <ShoppingCart className="w-10 h-10 mx-auto mb-2 text-[#E5E5E5]" />
            <p>No orders matched the filter criteria.</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8F8F8] border-b border-[#E5E5E5] text-[10px] uppercase tracking-wider text-[#767676]">
                <th className="py-3 px-4 font-bold">Order ID</th>
                <th className="py-3 px-4 font-bold">Customer</th>
                <th className="py-3 px-4 font-bold">Branch</th>
                <th className="py-3 px-4 font-bold text-center">Items</th>
                <th className="py-3 px-4 font-bold text-right">Total</th>
                <th className="py-3 px-4 font-bold">Date</th>
                <th className="py-3 px-4 font-bold text-center">Status</th>
                <th className="py-3 px-4 font-bold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F0F0]">
              {orders.map((ord) => {
                const branchName =
                  ord.branchId && typeof ord.branchId === 'object' ? ord.branchId.name : 'Branch';
                const badgeClass = STATUS_BADGES[ord.orderStatus] || STATUS_BADGES.Pending;

                return (
                  <tr key={ord._id} className="hover:bg-[#FAFAFA]">
                    <td className="py-3 px-4 font-mono font-bold text-[#111111]">#{ord.orderNumber}</td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#111111]">{ord.customerName}</p>
                      <p className="text-[11px] text-[#767676]">{ord.phone}</p>
                    </td>
                    <td className="py-3 px-4 text-[#333333] max-w-[180px] truncate">{branchName}</td>
                    <td className="py-3 px-4 text-center font-mono">{ord.items.length}</td>
                    <td className="py-3 px-4 text-right font-bold text-[#111111]">
                      {formatCurrency(ord.totalPrice)}
                    </td>
                    <td className="py-3 px-4 text-[#767676]">{formatDate(ord.createdAt)}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-block px-2.5 py-0.5 text-[10px] font-bold uppercase border ${badgeClass}`}>
                        {ord.orderStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelectedOrder(ord)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#111111] hover:bg-black text-white text-[10px] font-semibold uppercase tracking-wider"
                      >
                        <Eye className="w-3 h-3 text-[#C5A46D]" />
                        <span>Manage</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-4 py-3 border-t border-[#E5E5E5] flex items-center justify-between text-xs">
            <span className="text-[#767676]">
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1 border border-[#E5E5E5] disabled:opacity-40"
              >
                Prev
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 border border-[#E5E5E5] disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Order Details Slide-Over Drawer / Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-[#111111]/70 backdrop-blur-xs flex justify-end">
          <div className="bg-white w-full max-w-xl h-full overflow-y-auto shadow-2xl flex flex-col justify-between">
            <div>
              <div className="sticky top-0 bg-[#111111] text-white px-6 py-4 flex items-center justify-between z-10">
                <div>
                  <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block">
                    Order Inspector
                  </span>
                  <h2 className="font-mono text-lg font-bold">#{selectedOrder.orderNumber}</h2>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-1.5 text-neutral-300 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-6 text-xs">
                {/* Status Transition Control */}
                <div className="p-4 bg-[#F8F8F8] border border-[#E5E5E5] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold uppercase tracking-wider text-[#111111]">
                      Workflow Status Transition
                    </span>
                    <span className={`px-2 py-0.5 text-[10px] font-bold uppercase border ${STATUS_BADGES[selectedOrder.orderStatus] || ''}`}>
                      {selectedOrder.orderStatus}
                    </span>
                  </div>

                  {selectedOrder.orderStatus !== 'Delivered' && selectedOrder.orderStatus !== 'Cancelled' ? (
                    <div className="flex flex-wrap gap-2">
                      {STATUS_FLOW.map((st) => (
                        <button
                          key={st}
                          disabled={updatingStatus || selectedOrder.orderStatus === st}
                          onClick={() => handleStatusChange(selectedOrder._id, st)}
                          className={`px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider border transition-colors ${
                            selectedOrder.orderStatus === st
                              ? 'bg-[#111111] text-[#C5A46D] border-[#111111]'
                              : 'bg-white text-[#111111] border-[#E5E5E5] hover:border-[#111111]'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] text-[#767676] flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 text-[#C5A46D]" />
                      <span>This order is in a finalized state ({selectedOrder.orderStatus}).</span>
                    </p>
                  )}
                </div>

                {/* Client & Fulfillment Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border border-[#E5E5E5] p-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider font-bold text-[#767676] mb-1">
                      Client Details
                    </p>
                    <p className="font-bold text-[#111111]">{selectedOrder.customerName}</p>
                    <p className="text-[#333333]">{selectedOrder.phone}</p>
                    <p className="text-[#767676] mt-1">
                      Placed: {formatDate(selectedOrder.createdAt)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider font-bold text-[#767676] mb-1">
                      Logistics & Payment
                    </p>
                    <p className="font-semibold text-[#111111] flex items-center gap-1.5 capitalize">
                      {selectedOrder.deliveryMethod === 'courier' ? (
                        <Truck className="w-3.5 h-3.5 text-[#C5A46D]" />
                      ) : (
                        <Store className="w-3.5 h-3.5 text-[#C5A46D]" />
                      )}
                      <span>{selectedOrder.deliveryMethod || selectedOrder.deliveryType}</span>
                    </p>
                    <p className="text-[#333333] mt-0.5">
                      {selectedOrder.address}, {selectedOrder.city}
                    </p>
                    <p className="text-[#767676] mt-1 uppercase">
                      {selectedOrder.paymentMethod} • <strong className="text-[#111111]">{selectedOrder.paymentStatus}</strong>
                    </p>
                  </div>
                </div>

                {/* Items Snapshot */}
                <div className="border border-[#E5E5E5]">
                  <div className="px-4 py-2.5 bg-[#F8F8F8] border-b border-[#E5E5E5] font-bold uppercase tracking-wider text-[10px] text-[#767676]">
                    Items Snapshot ({selectedOrder.items.length})
                  </div>
                  <div className="divide-y divide-[#F0F0F0]">
                    {selectedOrder.items.map((item, idx) => (
                      <div key={idx} className="p-4 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          {item.image && (
                            <img src={item.image} alt={item.productName} className="w-12 h-14 object-cover border border-[#E5E5E5]" />
                          )}
                          <div>
                            <p className="font-semibold text-[#111111]">{item.productName}</p>
                            <p className="text-[11px] text-[#767676]">
                              {item.color} / {item.size} × {item.quantity}
                            </p>
                            <p className="text-[11px] text-[#767676]">
                              Unit: {formatCurrency(item.price)}
                            </p>
                          </div>
                        </div>
                        <span className="font-bold text-[#111111]">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="p-4 bg-[#FAFAFA] border-t border-[#E5E5E5] space-y-1.5">
                    <div className="flex justify-between text-[#767676]">
                      <span>Subtotal</span>
                      <span>{formatCurrency(selectedOrder.subtotal)}</span>
                    </div>
                    {selectedOrder.discount > 0 && (
                      <div className="flex justify-between text-emerald-700">
                        <span>Discount Savings</span>
                        <span>-{formatCurrency(selectedOrder.discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-[#767676]">
                      <span>Delivery Fee</span>
                      <span>{formatCurrency(selectedOrder.deliveryPrice)}</span>
                    </div>
                    <div className="flex justify-between font-serif text-base font-bold text-[#111111] pt-2 border-t border-[#E5E5E5]">
                      <span>Order Total</span>
                      <span>{formatCurrency(selectedOrder.totalPrice)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {selectedOrder.orderStatus !== 'Delivered' && selectedOrder.orderStatus !== 'Cancelled' && (
              <div className="p-5 border-t border-[#E5E5E5] bg-[#F8F8F8] flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={() => handleCancelOrder(selectedOrder._id)}
                  className="px-4 py-2.5 border border-red-300 text-red-600 hover:bg-red-50 text-xs font-bold uppercase tracking-wider disabled:opacity-50"
                >
                  Cancel Order & Restore Stock
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="px-5 py-2.5 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
