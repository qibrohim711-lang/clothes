import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Package,
  Clock,
  Truck,
  Store,
  CheckCircle2,
  XCircle,
  Loader2,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ordersAPI } from '../services/api';
import { Order, OrderStatus } from '../types';
import { formatCurrency, formatDate } from '../utils/formatters';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

export const OrdersPage: React.FC = () => {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed' | 'cancelled'>('all');
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [confirmCancelModal, setConfirmCancelModal] = useState<Order | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      showToast({
        type: 'info',
        title: 'Authentication Required',
        message: 'Please sign in to view your order history.',
      });
      navigate('/login?redirect=/orders');
    }
  }, [isAuthenticated, authLoading, navigate, showToast]);

  const fetchOrders = async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const response = await ordersAPI.getMyOrders();
      if (response && response.orders) {
        setOrders(response.orders);
      }
    } catch (err: unknown) {
      const errObj = err as { response?: { data?: { message?: string } } };
      showToast({
        type: 'error',
        title: 'Failed to Load Orders',
        message: errObj?.response?.data?.message || 'Could not retrieve your orders.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchOrders();
    }
  }, [isAuthenticated]);

  const handleCancelOrder = async (order: Order) => {
    setCancellingOrderId(order._id);
    try {
      await ordersAPI.cancel(order._id);
      showToast({
        type: 'success',
        title: 'Order Cancelled',
        message: `Order #${order.orderNumber} has been cancelled and inventory reserved was released.`,
      });
      setOrders((prev) =>
        prev.map((o) => (o._id === order._id ? { ...o, orderStatus: 'Cancelled' as OrderStatus } : o))
      );
      setConfirmCancelModal(null);
    } catch (err: unknown) {
      const errObj = err as { response?: { data?: { message?: string } } };
      showToast({
        type: 'error',
        title: 'Cancellation Failed',
        message: errObj?.response?.data?.message || 'Unable to cancel this order.',
      });
    } finally {
      setCancellingOrderId(null);
    }
  };

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'Delivered':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
            <CheckCircle2 className="w-3 h-3" />
            <span>Delivered</span>
          </span>
        );
      case 'Cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-500/15 text-rose-500 border border-rose-500/30">
            <XCircle className="w-3 h-3" />
            <span>Cancelled</span>
          </span>
        );
      case 'Shipped':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-500/15 text-purple-400 border border-purple-500/30">
            <Truck className="w-3 h-3" />
            <span>In Transit</span>
          </span>
        );
      case 'Processing':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-sky-500/15 text-sky-400 border border-sky-500/30">
            <RefreshCw className="w-3 h-3" />
            <span>Processing</span>
          </span>
        );
      case 'Confirmed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
            <CheckCircle2 className="w-3 h-3" />
            <span>Confirmed</span>
          </span>
        );
      case 'Pending':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-500 border border-amber-500/30">
            <Clock className="w-3 h-3" />
            <span>Pending Review</span>
          </span>
        );
    }
  };

  const filteredOrders = orders.filter((order) => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'active') {
      return ['Pending', 'Confirmed', 'Processing', 'Shipped'].includes(order.orderStatus);
    }
    if (statusFilter === 'completed') {
      return order.orderStatus === 'Delivered';
    }
    if (statusFilter === 'cancelled') {
      return order.orderStatus === 'Cancelled';
    }
    return true;
  });

  if (authLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#FAFAFA] dark:bg-[#050505]">
        <Loader2 className="w-8 h-8 animate-spin text-[#0A0A0A] dark:text-white" />
      </div>
    );
  }

  return (
    <div className="bg-[#FAFAFA] dark:bg-[#050505] text-[#0A0A0A] dark:text-white py-8 sm:py-12 min-h-screen transition-colors duration-300">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <Breadcrumbs items={[{ label: 'Client Profile', href: '/profile' }, { label: 'My Orders' }]} />

        <div className="mt-4 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#6E6E6E] dark:text-[#8E8E8E] block mb-1">
              Retail Dispatch &amp; History
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold uppercase tracking-[-0.03em]">
              My Orders &amp; Reservations
            </h1>
            <p className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E] mt-1 font-light">
              Track real-time dispatch progress, salon collections, and historical receipts.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            disabled={loading}
            className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#F2F2F0] dark:bg-[#111111] border border-black/[0.12] dark:border-white/[0.14] text-xs font-semibold hover:opacity-80 transition-opacity"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex border-b border-black/[0.12] dark:border-white/[0.14] mb-6 overflow-x-auto gap-1">
          {[
            { id: 'all', label: `All Orders (${orders.length})` },
            {
              id: 'active',
              label: `Active (${orders.filter((o) => ['Pending', 'Confirmed', 'Processing', 'Shipped'].includes(o.orderStatus)).length})`,
            },
            {
              id: 'completed',
              label: `Completed (${orders.filter((o) => o.orderStatus === 'Delivered').length})`,
            },
            {
              id: 'cancelled',
              label: `Cancelled (${orders.filter((o) => o.orderStatus === 'Cancelled').length})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id as typeof statusFilter)}
              className={`px-5 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 whitespace-nowrap transition-colors ${
                statusFilter === tab.id
                  ? 'border-[#0A0A0A] dark:border-white text-[#0A0A0A] dark:text-white'
                  : 'border-transparent text-[#6E6E6E] dark:text-[#8E8E8E] hover:text-current'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Orders Listing */}
        {loading ? (
          <div className="rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] p-16 border border-black/[0.12] dark:border-white/[0.14] flex flex-col items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin mb-3" />
            <p className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E]">Loading your atelier reservations...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] p-16 border border-black/[0.12] dark:border-white/[0.14] text-center">
            <Package className="w-12 h-12 opacity-30 mx-auto mb-4" />
            <h3 className="text-xl font-bold uppercase mb-2">No Orders Found</h3>
            <p className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E] mb-6 max-w-sm mx-auto">
              {statusFilter === 'all'
                ? 'You have not placed any orders yet. Discover our latest collections.'
                : `No orders matching filter "${statusFilter}".`}
            </p>
            <Link
              to="/catalog"
              className="inline-block px-8 py-3.5 rounded-lg bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] text-xs font-bold uppercase tracking-widest hover:opacity-85 transition-opacity"
            >
              Explore Collections
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredOrders.map((order) => {
              const canCancel = order.orderStatus === 'Pending' || order.orderStatus === 'Confirmed';

              return (
                <div
                  key={order._id}
                  className="rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] border border-black/[0.12] dark:border-white/[0.14] overflow-hidden"
                >
                  <div className="p-5 border-b border-black/[0.08] dark:border-white/[0.1] bg-[#FAFAFA]/60 dark:bg-[#050505]/40 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-4 text-xs">
                      <div>
                        <span className="text-[10px] text-[#6E6E6E] dark:text-[#8E8E8E] uppercase tracking-wider block">
                          Order Number
                        </span>
                        <span className="font-mono font-bold text-sm">#{order.orderNumber}</span>
                      </div>
                      <div className="hidden sm:block w-px h-8 bg-black/[0.12] dark:bg-white/[0.14]" />
                      <div>
                        <span className="text-[10px] text-[#6E6E6E] dark:text-[#8E8E8E] uppercase tracking-wider block">
                          Date Placed
                        </span>
                        <span className="font-medium">{formatDate(order.createdAt)}</span>
                      </div>
                      <div className="hidden sm:block w-px h-8 bg-black/[0.12] dark:bg-white/[0.14]" />
                      <div>
                        <span className="text-[10px] text-[#6E6E6E] dark:text-[#8E8E8E] uppercase tracking-wider block">
                          Fulfillment Salon
                        </span>
                        <span className="font-medium">
                          {typeof order.branchId === 'object' && order.branchId !== null
                            ? order.branchId.name
                            : 'STYLESTORE Salon'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {getStatusBadge(order.orderStatus)}
                      <span className="font-bold text-base tabular-nums">
                        {formatCurrency(order.totalPrice)}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 divide-y divide-black/[0.08] dark:divide-white/[0.08]">
                    {order.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-4">
                          <img
                            src={
                              item.image ||
                              'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=300&q=80'
                            }
                            alt={item.productName}
                            className="w-16 h-20 rounded-lg object-cover bg-[#FAFAFA] dark:bg-[#050505] shrink-0"
                          />
                          <div>
                            <h4 className="font-semibold text-xs sm:text-sm">{item.productName}</h4>
                            <div className="text-[11px] text-[#6E6E6E] dark:text-[#8E8E8E] space-y-0.5 mt-1">
                              <p>
                                Color: <strong className="text-[#0A0A0A] dark:text-white">{item.color}</strong> • Size:{' '}
                                <strong className="text-[#0A0A0A] dark:text-white">{item.size}</strong>
                              </p>
                              <p>
                                Qty: {item.quantity} × {formatCurrency(item.price)}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="text-right self-end sm:self-center">
                          <span className="font-semibold text-xs sm:text-sm tabular-nums">
                            {formatCurrency(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-5 border-t border-black/[0.08] dark:border-white/[0.1] bg-[#FAFAFA]/60 dark:bg-[#050505]/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
                    <div className="flex items-start gap-2 text-[#6E6E6E] dark:text-[#8E8E8E]">
                      {order.deliveryMethod === 'courier' ? (
                        <Truck className="w-4 h-4 shrink-0 mt-0.5 text-[#0A0A0A] dark:text-white" />
                      ) : (
                        <Store className="w-4 h-4 shrink-0 mt-0.5 text-[#0A0A0A] dark:text-white" />
                      )}
                      <div>
                        <span className="font-semibold text-[#0A0A0A] dark:text-white capitalize">
                          {order.deliveryMethod === 'courier' ? 'Express Courier: ' : 'Boutique Pickup: '}
                        </span>
                        <span>
                          {order.deliveryMethod === 'courier'
                            ? `${order.address || 'Address on file'}, ${order.city || 'Tashkent'}`
                            : `${typeof order.branchId === 'object' && order.branchId !== null ? order.branchId.name : 'Flagship'}, ${typeof order.branchId === 'object' && order.branchId !== null ? order.branchId.address : 'Amir Temur 108'}`}
                        </span>
                        <div className="mt-0.5 text-[11px]">
                          <span>
                            Payment: <strong className="text-[#0A0A0A] dark:text-white uppercase">{order.paymentMethod.replace(/_/g, ' ')}</strong>
                          </span>
                          <span>
                            {' '}• Status: <strong className="text-[#0A0A0A] dark:text-white">{order.paymentStatus}</strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                      {canCancel && (
                        <button
                          onClick={() => setConfirmCancelModal(order)}
                          disabled={cancellingOrderId === order._id}
                          className="px-4 py-2 rounded-lg border border-red-500/40 text-red-500 hover:bg-red-500/10 text-[11px] font-semibold uppercase tracking-wider transition-colors disabled:opacity-50"
                        >
                          {cancellingOrderId === order._id ? 'Cancelling...' : 'Cancel Order'}
                        </button>
                      )}

                      {order.orderStatus === 'Delivered' && (
                        <Link
                          to="/catalog"
                          className="px-4 py-2 rounded-lg bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] hover:opacity-85 text-[11px] font-bold uppercase tracking-wider transition-opacity"
                        >
                          Shop Again
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Cancel Confirmation Modal */}
        {confirmCancelModal && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
            <div className="rounded-2xl bg-[#FAFAFA] dark:bg-[#111111] max-w-md w-full p-6 sm:p-8 border border-black/[0.12] dark:border-white/[0.14] shadow-2xl">
              <div className="w-12 h-12 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center mb-4 border border-red-500/30">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold uppercase mb-2">
                Cancel Order #{confirmCancelModal.orderNumber}?
              </h3>
              <p className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E] mb-6 leading-relaxed">
                Cancelling this order will immediately release reserved boutique inventory and void the order request. This action cannot be undone.
              </p>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmCancelModal(null)}
                  className="px-4 py-2.5 rounded-lg border border-black/[0.15] dark:border-white/[0.2] text-xs font-semibold uppercase tracking-wider hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                >
                  Keep Order
                </button>
                <button
                  type="button"
                  disabled={cancellingOrderId === confirmCancelModal._id}
                  onClick={() => handleCancelOrder(confirmCancelModal)}
                  className="px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-2"
                >
                  {cancellingOrderId === confirmCancelModal._id ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Cancelling...</span>
                    </>
                  ) : (
                    <span>Confirm Cancellation</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
