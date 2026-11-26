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
    } catch (err: any) {
      console.warn('Could not fetch orders:', err);
      showToast({
        type: 'error',
        title: 'Failed to Load Orders',
        message: err?.response?.data?.message || 'Could not retrieve your orders.',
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
      // Update local state
      setOrders((prev) =>
        prev.map((o) => (o._id === order._id ? { ...o, orderStatus: 'Cancelled' as OrderStatus } : o))
      );
      setConfirmCancelModal(null);
    } catch (err: any) {
      console.error('Cancel order error:', err);
      showToast({
        type: 'error',
        title: 'Cancellation Failed',
        message: err?.response?.data?.message || 'Unable to cancel this order.',
      });
    } finally {
      setCancellingOrderId(null);
    }
  };

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'Delivered':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            <span>Delivered</span>
          </span>
        );
      case 'Cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-rose-50 text-rose-800 border border-rose-200">
            <XCircle className="w-3 h-3 text-rose-600" />
            <span>Cancelled</span>
          </span>
        );
      case 'Shipped':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-800 border border-purple-200">
            <Truck className="w-3 h-3 text-purple-600" />
            <span>In Transit</span>
          </span>
        );
      case 'Processing':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-800 border border-blue-200">
            <RefreshCw className="w-3 h-3 text-blue-600" />
            <span>Processing</span>
          </span>
        );
      case 'Confirmed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-800 border border-indigo-200">
            <CheckCircle2 className="w-3 h-3 text-indigo-600" />
            <span>Confirmed</span>
          </span>
        );
      case 'Pending':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200">
            <Clock className="w-3 h-3 text-amber-600" />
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
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#C5A46D]" />
      </div>
    );
  }

  return (
    <div className="bg-[#F8F8F8] py-8 sm:py-12 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: 'Client Profile', href: '/profile' }, { label: 'My Orders' }]} />

        <div className="mt-4 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block mb-1">
              Retail Dispatch & History
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#111111] tracking-tight">
              My Orders & Reservations
            </h1>
            <p className="text-xs text-[#767676] mt-1 font-light">
              Track real-time dispatch progress, salon collections, and historical receipts.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            disabled={loading}
            className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-2 bg-white border border-[#E5E5E5] text-xs font-semibold text-[#111111] hover:bg-[#F8F8F8] transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex border-b border-[#E5E5E5] mb-6 overflow-x-auto">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-5 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 whitespace-nowrap transition-colors ${
              statusFilter === 'all'
                ? 'border-[#111111] text-[#111111]'
                : 'border-transparent text-[#767676] hover:text-[#111111]'
            }`}
          >
            All Orders ({orders.length})
          </button>
          <button
            onClick={() => setStatusFilter('active')}
            className={`px-5 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 whitespace-nowrap transition-colors ${
              statusFilter === 'active'
                ? 'border-[#111111] text-[#111111]'
                : 'border-transparent text-[#767676] hover:text-[#111111]'
            }`}
          >
            Active ({orders.filter((o) => ['Pending', 'Confirmed', 'Processing', 'Shipped'].includes(o.orderStatus)).length})
          </button>
          <button
            onClick={() => setStatusFilter('completed')}
            className={`px-5 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 whitespace-nowrap transition-colors ${
              statusFilter === 'completed'
                ? 'border-[#111111] text-[#111111]'
                : 'border-transparent text-[#767676] hover:text-[#111111]'
            }`}
          >
            Completed ({orders.filter((o) => o.orderStatus === 'Delivered').length})
          </button>
          <button
            onClick={() => setStatusFilter('cancelled')}
            className={`px-5 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 whitespace-nowrap transition-colors ${
              statusFilter === 'cancelled'
                ? 'border-[#111111] text-[#111111]'
                : 'border-transparent text-[#767676] hover:text-[#111111]'
            }`}
          >
            Cancelled ({orders.filter((o) => o.orderStatus === 'Cancelled').length})
          </button>
        </div>

        {/* Orders Listing */}
        {loading ? (
          <div className="bg-white p-16 border border-[#E5E5E5] flex flex-col items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-[#C5A46D] mb-3" />
            <p className="text-xs text-[#767676]">Loading your atelier reservations...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-white p-16 border border-[#E5E5E5] text-center shadow-xs">
            <Package className="w-12 h-12 text-[#E5E5E5] mx-auto mb-4" />
            <h3 className="font-serif text-xl font-bold text-[#111111] mb-2">No Orders Found</h3>
            <p className="text-xs text-[#767676] mb-6 max-w-sm mx-auto">
              {statusFilter === 'all'
                ? 'You have not placed any orders yet. Discover our latest collections.'
                : `No orders matching filter "${statusFilter}".`}
            </p>
            <Link
              to="/catalog"
              className="inline-block px-8 py-3.5 bg-[#111111] text-white text-xs font-semibold uppercase tracking-widest hover:bg-[#222222] transition-colors"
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
                  className="bg-white border border-[#E5E5E5] shadow-xs hover:border-[#111111]/30 transition-all"
                >
                  {/* Card Header */}
                  <div className="p-5 border-b border-[#F0F0F0] bg-[#FAFAFA] flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-4 text-xs">
                      <div>
                        <span className="text-[10px] text-[#767676] uppercase tracking-wider block">
                          Order Number
                        </span>
                        <span className="font-mono font-bold text-[#111111] text-sm">
                          #{order.orderNumber}
                        </span>
                      </div>
                      <div className="hidden sm:block w-px h-8 bg-[#E5E5E5]" />
                      <div>
                        <span className="text-[10px] text-[#767676] uppercase tracking-wider block">
                          Date Placed
                        </span>
                        <span className="font-medium text-[#111111]">
                          {formatDate(order.createdAt)}
                        </span>
                      </div>
                      <div className="hidden sm:block w-px h-8 bg-[#E5E5E5]" />
                      <div>
                        <span className="text-[10px] text-[#767676] uppercase tracking-wider block">
                          Fulfillment Salon
                        </span>
                        <span className="font-medium text-[#111111]">
                          {typeof order.branchId === 'object' && order.branchId !== null
                            ? order.branchId.name
                            : 'STYLESTORE Salon'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {getStatusBadge(order.orderStatus)}
                      <span className="font-serif font-bold text-base text-[#111111]">
                        {formatCurrency(order.totalPrice)}
                      </span>
                    </div>
                  </div>

                  {/* Card Body: Items */}
                  <div className="p-5 sm:p-6 divide-y divide-[#F0F0F0]">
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
                            className="w-16 h-20 object-cover bg-stone-100 border border-[#E5E5E5] shrink-0"
                          />
                          <div>
                            <h4 className="font-semibold text-xs sm:text-sm text-[#111111]">
                              {item.productName}
                            </h4>
                            <div className="text-[11px] text-[#767676] space-y-0.5 mt-1">
                              <p>
                                Color: <strong className="text-[#111111]">{item.color}</strong> • Size:{' '}
                                <strong className="text-[#111111]">{item.size}</strong>
                              </p>
                              <p>
                                Qty: {item.quantity} × {formatCurrency(item.price)}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="text-right self-end sm:self-center">
                          <span className="font-semibold text-xs sm:text-sm text-[#111111]">
                            {formatCurrency(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Card Footer: Delivery and Order Actions */}
                  <div className="p-5 border-t border-[#F0F0F0] bg-[#FAFAFA] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
                    <div className="flex items-start gap-2 text-[#767676]">
                      {order.deliveryMethod === 'courier' ? (
                        <Truck className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5" />
                      ) : (
                        <Store className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5" />
                      )}
                      <div>
                        <span className="font-semibold text-[#111111] capitalize">
                          {order.deliveryMethod === 'courier' ? 'Express Courier: ' : 'Boutique Pickup: '}
                        </span>
                        <span>
                          {order.deliveryMethod === 'courier'
                            ? `${order.address || 'Address on file'}, ${order.city || 'Tashkent'}`
                            : `${typeof order.branchId === 'object' && order.branchId !== null ? order.branchId.name : 'Flagship'}, ${typeof order.branchId === 'object' && order.branchId !== null ? order.branchId.address : 'Amir Temur 108'}`}
                        </span>
                        <div className="mt-0.5 text-[11px]">
                          <span>Payment: <strong className="text-[#111111] uppercase">{order.paymentMethod.replace(/_/g, ' ')}</strong></span>
                          <span> • Status: <strong className="text-[#111111]">{order.paymentStatus}</strong></span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                      {canCancel && (
                        <button
                          onClick={() => setConfirmCancelModal(order)}
                          disabled={cancellingOrderId === order._id}
                          className="px-4 py-2 border border-red-300 text-red-600 hover:bg-red-50 text-[11px] font-semibold uppercase tracking-wider transition-colors disabled:opacity-50"
                        >
                          {cancellingOrderId === order._id ? 'Cancelling...' : 'Cancel Order'}
                        </button>
                      )}

                      {order.orderStatus === 'Delivered' && (
                        <Link
                          to="/catalog"
                          className="px-4 py-2 bg-[#111111] text-white hover:bg-[#222222] text-[11px] font-semibold uppercase tracking-wider transition-colors"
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
          <div className="fixed inset-0 z-50 bg-[#111111]/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white max-w-md w-full p-6 sm:p-8 border border-[#E5E5E5] shadow-2xl">
              <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mb-4 border border-red-200">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-[#111111] mb-2">
                Cancel Order #{confirmCancelModal.orderNumber}?
              </h3>
              <p className="text-xs text-[#767676] mb-6 leading-relaxed">
                Cancelling this order will immediately release reserved boutique inventory and void the order request. This action cannot be undone.
              </p>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmCancelModal(null)}
                  className="px-4 py-2.5 border border-[#E5E5E5] text-xs font-semibold text-[#111111] uppercase tracking-wider hover:bg-[#F8F8F8] transition-colors"
                >
                  Keep Order
                </button>
                <button
                  type="button"
                  disabled={cancellingOrderId === confirmCancelModal._id}
                  onClick={() => handleCancelOrder(confirmCancelModal)}
                  className="px-5 py-2.5 bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white text-xs font-semibold uppercase tracking-wider transition-colors flex items-center gap-2"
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
