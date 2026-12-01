import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Lock,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Truck,
  Store,
  CreditCard,
  Banknote,
  AlertCircle,
  Loader2,
  MapPin,
  Clock,
  ChevronRight,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { branchesAPI, ordersAPI, settingsAPI } from '../services/api';
import { Branch, Order } from '../types';
import { formatCurrency } from '../utils/formatters';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

export const CheckoutPage: React.FC = () => {
  const { items, summary, clearCart, selectedBranchId, setSelectedBranchId } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [branches, setBranches] = useState<Branch[]>([]);
  const [deliveryConfig, setDeliveryConfig] = useState({ fee: 15, freeThreshold: 200 });
  const [deliveryMethod, setDeliveryMethod] = useState<'courier' | 'pickup'>('courier');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'cod'>('cod');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || 'Tashkent',
    notes: '',
  });

  useEffect(() => {
    let isMounted = true;
    branchesAPI
      .getAll()
      .then((data) => {
        if (isMounted && data && data.length > 0) {
          setBranches(data);
          const exists = data.some((b) => b._id === selectedBranchId);
          if (!exists) {
            setSelectedBranchId(data[0]._id);
          }
        }
      })
      .catch((err) => {
        console.warn('Could not fetch branches from API:', err);
      });

    settingsAPI
      .get()
      .then((res) => {
        if (isMounted && res.settings) {
          setDeliveryConfig({
            fee: res.settings.deliveryFee ?? 15,
            freeThreshold: res.settings.freeDeliveryThreshold ?? 200,
          });
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, [selectedBranchId, setSelectedBranchId]);

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        firstName: prev.firstName || user.firstName || '',
        lastName: prev.lastName || user.lastName || '',
        phone: prev.phone || user.phone || '',
        address: prev.address || user.address || '',
        city: prev.city || user.city || 'Tashkent',
      }));
    }
  }, [user]);

  const activeBranch = branches.find((b) => b._id === selectedBranchId) || branches[0];
  const qualifiesForFreeCourier =
    deliveryConfig.freeThreshold > 0 && summary.subtotal >= deliveryConfig.freeThreshold;
  const computedDeliveryFee =
    deliveryMethod === 'pickup' ? 0 : qualifiesForFreeCourier ? 0 : deliveryConfig.fee;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!isAuthenticated) {
      showToast({
        type: 'info',
        title: 'Sign In Required',
        message: 'Please authenticate to complete your couture reservation.',
      });
      navigate('/login?redirect=/checkout');
      return;
    }

    if (items.length === 0) {
      setErrorMessage('Your shopping bag is empty.');
      return;
    }

    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      setErrorMessage('Please provide your first and last name.');
      return;
    }

    if (!formData.phone.trim()) {
      setErrorMessage('Please provide a valid contact telephone number.');
      return;
    }

    if (deliveryMethod === 'courier' && (!formData.address.trim() || !formData.city.trim())) {
      setErrorMessage('Street address and city are required for express courier delivery.');
      return;
    }

    const orderPayload = {
      branchId: selectedBranchId || branches[0]?._id || 'br_001',
      items: items.map((item) => ({
        productId: item.productId,
        color: item.color,
        size: item.size,
        quantity: item.quantity,
      })),
      customerName: `${formData.firstName.trim()} ${formData.lastName.trim()}`,
      phone: formData.phone.trim(),
      deliveryMethod,
      address: deliveryMethod === 'courier' ? formData.address.trim() : undefined,
      city: deliveryMethod === 'courier' ? formData.city.trim() : undefined,
      paymentMethod: paymentMethod === 'cash' ? 'cash' : 'cash_on_delivery',
      notes: formData.notes.trim() || undefined,
    };

    setIsSubmitting(true);

    try {
      const response = await ordersAPI.create(orderPayload);
      if (response.success && response.order) {
        setCompletedOrder(response.order);
        clearCart();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        showToast({
          type: 'success',
          title: 'Order Placed Successfully',
          message: `Order #${response.order.orderNumber} has been reserved.`,
        });
      } else {
        throw new Error(response.message || 'Failed to place order');
      }
    } catch (err: unknown) {
      const errObj = err as { response?: { data?: { message?: string } }; message?: string };
      const apiMsg =
        errObj?.response?.data?.message ||
        errObj?.message ||
        'An unexpected error occurred while placing your order. Please check stock availability.';
      setErrorMessage(apiMsg);
      showToast({
        type: 'error',
        title: 'Order Submission Failed',
        message: apiMsg,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (completedOrder) {
    return (
      <div className="bg-[#FAFAFA] dark:bg-[#050505] text-[#0A0A0A] dark:text-white min-h-[85vh] py-16 flex items-center justify-center px-4 transition-colors duration-300">
        <div className="max-w-xl w-full rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] p-8 sm:p-12 border border-black/[0.12] dark:border-white/[0.14] shadow-2xl text-center">
          <div className="w-16 h-16 rounded-full bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#6E6E6E] dark:text-[#8E8E8E] block mb-1">
            Confirmed &amp; Reserved
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold uppercase tracking-[-0.02em] mb-2">
            Thank You, {completedOrder.customerName}
          </h1>
          <p className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E] mb-6 leading-relaxed font-light">
            Your tailored atelier order <strong className="text-[#0A0A0A] dark:text-white font-semibold">#{completedOrder.orderNumber}</strong> has been confirmed and reserved in real-time retail inventory.
          </p>

          <div className="p-5 rounded-xl bg-[#FAFAFA] dark:bg-[#050505] border border-black/[0.1] dark:border-white/[0.12] text-left text-xs space-y-3 mb-8">
            <div className="flex justify-between items-center pb-2 border-b border-black/[0.08] dark:border-white/[0.1]">
              <span className="text-[#6E6E6E] dark:text-[#8E8E8E]">Order Number:</span>
              <span className="font-mono font-bold">{completedOrder.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E6E6E] dark:text-[#8E8E8E]">Fulfillment Salon:</span>
              <span className="font-semibold">
                {typeof completedOrder.branchId === 'object' && completedOrder.branchId !== null
                  ? completedOrder.branchId.name
                  : activeBranch?.name || 'STYLESTORE Flagship'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E6E6E] dark:text-[#8E8E8E]">Delivery Method:</span>
              <span className="font-semibold capitalize">
                {completedOrder.deliveryMethod === 'courier' ? 'Express Courier Dispatch' : 'Boutique Salon Pickup'}
              </span>
            </div>
            {completedOrder.address && (
              <div className="flex justify-between">
                <span className="text-[#6E6E6E] dark:text-[#8E8E8E]">Destination:</span>
                <span className="font-semibold text-right">
                  {completedOrder.address}, {completedOrder.city}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#6E6E6E] dark:text-[#8E8E8E]">Payment Protocol:</span>
              <span className="font-semibold uppercase">
                {completedOrder.paymentMethod.replace(/_/g, ' ')} ({completedOrder.paymentStatus})
              </span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-black/[0.1] dark:border-white/[0.12] text-sm">
              <span className="font-bold">Total Amount:</span>
              <span className="font-bold tabular-nums">{formatCurrency(completedOrder.totalPrice)}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              to="/orders"
              className="inline-flex items-center justify-center gap-2 py-3.5 rounded-lg bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] hover:opacity-85 text-xs font-bold tracking-wider uppercase transition-opacity"
            >
              <span>View My Orders</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/catalog"
              className="inline-flex items-center justify-center gap-2 py-3.5 rounded-lg border border-black/[0.15] dark:border-white/[0.2] hover:bg-black/5 dark:hover:bg-white/10 text-xs font-semibold tracking-wider uppercase transition-colors"
            >
              <span>Continue Shopping</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-[#FAFAFA] dark:bg-[#050505] text-[#0A0A0A] dark:text-white min-h-[75vh] py-16 flex flex-col items-center justify-center px-4 text-center transition-colors duration-300">
        <div className="w-16 h-16 rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] border border-black/[0.12] dark:border-white/[0.14] flex items-center justify-center text-[#6E6E6E] dark:text-[#8E8E8E] mb-4">
          <Store className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-bold uppercase tracking-[-0.02em] mb-2">Your Shopping Bag is Empty</h2>
        <p className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E] mb-6 max-w-sm">
          Please select pieces from our seasonal collections before entering checkout.
        </p>
        <Link
          to="/catalog"
          className="px-8 py-3.5 rounded-lg bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] text-xs font-bold uppercase tracking-widest hover:opacity-85 transition-opacity"
        >
          Explore Collection
        </Link>
      </div>
    );
  }

  const inputClass =
    'w-full text-xs p-3 rounded-lg bg-[#FAFAFA] dark:bg-[#050505] border border-black/[0.12] dark:border-white/[0.14] focus:border-[#0A0A0A] dark:focus:border-white outline-none font-medium';

  return (
    <div className="bg-[#FAFAFA] dark:bg-[#050505] text-[#0A0A0A] dark:text-white py-8 sm:py-12 min-h-screen transition-colors duration-300">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <Breadcrumbs items={[{ label: 'Bag', href: '/cart' }, { label: 'Checkout & Reservation' }]} />

        <div className="mt-4 mb-8">
          <span className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#6E6E6E] dark:text-[#8E8E8E] block mb-1">
            Secure Order Protocol
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold uppercase tracking-[-0.03em]">
            Checkout &amp; Dispatch
          </h1>
          <p className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E] mt-1 font-light">
            Real-time atomic stock reservation across STYLESTORE retail boutiques and fulfillment centers.
          </p>
        </div>

        {!isAuthenticated && (
          <div className="mb-8 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
              <div className="text-xs">
                <span className="font-bold">Returning client? </span>
                <span className="text-[#6E6E6E] dark:text-[#8E8E8E]">
                  Sign in for express checkout, pre-filled addresses, and order history tracking.
                </span>
              </div>
            </div>
            <Link
              to="/login?redirect=/checkout"
              className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider underline shrink-0"
            >
              <span>Sign In / Register</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmitOrder}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column (8 cols) */}
            <div className="lg:col-span-8 space-y-6">
              {/* Step 1 */}
              <div className="rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] p-6 border border-black/[0.12] dark:border-white/[0.14]">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-black/[0.08] dark:border-white/[0.1]">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] text-[11px] font-bold flex items-center justify-center">
                      1
                    </span>
                    <h2 className="text-xs font-bold uppercase tracking-[0.16em]">
                      Fulfillment Salon &amp; Branch
                    </h2>
                  </div>
                  <span className="text-[11px] text-[#6E6E6E] dark:text-[#8E8E8E]">Inventory Origin</span>
                </div>

                <div className="space-y-3">
                  <label className="block text-xs font-semibold">Select Dedicated Branch Salon</label>
                  <select
                    value={selectedBranchId}
                    onChange={(e) => setSelectedBranchId(e.target.value)}
                    className={inputClass}
                  >
                    {branches.map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.name} — {b.address} ({b.phone})
                      </option>
                    ))}
                  </select>

                  {activeBranch && (
                    <div className="p-3.5 rounded-xl bg-[#FAFAFA] dark:bg-[#050505] border border-black/[0.08] dark:border-white/[0.12] flex items-start gap-2.5 text-xs text-[#6E6E6E] dark:text-[#8E8E8E]">
                      <MapPin className="w-4 h-4 text-[#0A0A0A] dark:text-white shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-[#0A0A0A] dark:text-white">{activeBranch.name}</p>
                        <p>{activeBranch.address}</p>
                        <p className="flex items-center gap-1.5 mt-0.5 text-[11px]">
                          <Clock className="w-3 h-3" />
                          <span>Working Hours: {activeBranch.workingHours}</span>
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Step 2 */}
              <div className="rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] p-6 border border-black/[0.12] dark:border-white/[0.14]">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-black/[0.08] dark:border-white/[0.1]">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] text-[11px] font-bold flex items-center justify-center">
                      2
                    </span>
                    <h2 className="text-xs font-bold uppercase tracking-[0.16em]">Delivery Protocol</h2>
                  </div>
                  <span className="text-[11px] text-[#6E6E6E] dark:text-[#8E8E8E]">Dispatch Type</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('courier')}
                    className={`p-4 rounded-xl border text-left flex flex-col justify-between transition-all ${
                      deliveryMethod === 'courier'
                        ? 'border-[#0A0A0A] dark:border-white bg-[#FAFAFA] dark:bg-[#050505]'
                        : 'border-black/[0.1] dark:border-white/[0.12] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-2">
                      <div className="flex items-center gap-2 font-semibold text-xs">
                        <Truck className="w-4 h-4" />
                        <span>Express Courier</span>
                      </div>
                      <span className="text-xs font-bold">
                        {summary.hasFreeShipping ? 'FREE' : '$15.00'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#6E6E6E] dark:text-[#8E8E8E] leading-relaxed">
                      White-glove doorstep delivery within 24–48 hours across the metropolitan area.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('pickup')}
                    className={`p-4 rounded-xl border text-left flex flex-col justify-between transition-all ${
                      deliveryMethod === 'pickup'
                        ? 'border-[#0A0A0A] dark:border-white bg-[#FAFAFA] dark:bg-[#050505]'
                        : 'border-black/[0.1] dark:border-white/[0.12] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-2">
                      <div className="flex items-center gap-2 font-semibold text-xs">
                        <Store className="w-4 h-4" />
                        <span>Boutique Pickup</span>
                      </div>
                      <span className="text-xs font-bold text-emerald-500">COMPLIMENTARY</span>
                    </div>
                    <p className="text-[11px] text-[#6E6E6E] dark:text-[#8E8E8E] leading-relaxed">
                      Collect in person at our {activeBranch?.name || 'Flagship'} salon within 2 hours.
                    </p>
                  </button>
                </div>
              </div>

              {/* Step 3 */}
              <div className="rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] p-6 border border-black/[0.12] dark:border-white/[0.14]">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-black/[0.08] dark:border-white/[0.1]">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] text-[11px] font-bold flex items-center justify-center">
                      3
                    </span>
                    <h2 className="text-xs font-bold uppercase tracking-[0.16em]">
                      Client Information &amp; Destination
                    </h2>
                  </div>
                  <span className="text-[11px] text-[#6E6E6E] dark:text-[#8E8E8E]">Contact Details</span>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.16em] text-[#6E6E6E] dark:text-[#8E8E8E] mb-1.5 font-semibold">
                        First Name *
                      </label>
                      <input
                        type="text"
                        name="firstName"
                        required
                        value={formData.firstName}
                        onChange={handleInputChange}
                        placeholder="e.g. Aziz"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.16em] text-[#6E6E6E] dark:text-[#8E8E8E] mb-1.5 font-semibold">
                        Last Name *
                      </label>
                      <input
                        type="text"
                        name="lastName"
                        required
                        value={formData.lastName}
                        onChange={handleInputChange}
                        placeholder="e.g. Rakhimov"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.16em] text-[#6E6E6E] dark:text-[#8E8E8E] mb-1.5 font-semibold">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      required
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="+998 90 123 45 67"
                      className={inputClass}
                    />
                  </div>

                  {deliveryMethod === 'courier' && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] uppercase tracking-[0.16em] text-[#6E6E6E] dark:text-[#8E8E8E] mb-1.5 font-semibold">
                          Street Address *
                        </label>
                        <input
                          type="text"
                          name="address"
                          required={deliveryMethod === 'courier'}
                          value={formData.address}
                          onChange={handleInputChange}
                          placeholder="Amir Temur Avenue, 45, Apt 12"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-[0.16em] text-[#6E6E6E] dark:text-[#8E8E8E] mb-1.5 font-semibold">
                          City *
                        </label>
                        <input
                          type="text"
                          name="city"
                          required={deliveryMethod === 'courier'}
                          value={formData.city}
                          onChange={handleInputChange}
                          placeholder="Tashkent"
                          className={inputClass}
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.16em] text-[#6E6E6E] dark:text-[#8E8E8E] mb-1.5 font-semibold">
                      Order Notes &amp; Special Instructions (Optional)
                    </label>
                    <textarea
                      name="notes"
                      rows={2}
                      value={formData.notes}
                      onChange={handleInputChange}
                      placeholder="Special packaging, preferred delivery hours, or gate security code..."
                      className={`${inputClass} resize-none`}
                    />
                  </div>
                </div>
              </div>

              {/* Step 4 */}
              <div className="rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] p-6 border border-black/[0.12] dark:border-white/[0.14]">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-black/[0.08] dark:border-white/[0.1]">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] text-[11px] font-bold flex items-center justify-center">
                      4
                    </span>
                    <h2 className="text-xs font-bold uppercase tracking-[0.16em]">Payment Settlement</h2>
                  </div>
                  <span className="text-[11px] text-[#6E6E6E] dark:text-[#8E8E8E]">Flexible Options</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`p-4 rounded-xl border text-left flex items-start gap-3 transition-all ${
                      paymentMethod === 'cod'
                        ? 'border-[#0A0A0A] dark:border-white bg-[#FAFAFA] dark:bg-[#050505]'
                        : 'border-black/[0.1] dark:border-white/[0.12] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <Banknote className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-xs">
                        {deliveryMethod === 'courier' ? 'Cash on Delivery (COD)' : 'Pay on Boutique Pickup'}
                      </p>
                      <p className="text-[11px] text-[#6E6E6E] dark:text-[#8E8E8E] mt-0.5 leading-relaxed">
                        Inspect items upon arrival and settle with the courier or salon specialist.
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cash')}
                    className={`p-4 rounded-xl border text-left flex items-start gap-3 transition-all ${
                      paymentMethod === 'cash'
                        ? 'border-[#0A0A0A] dark:border-white bg-[#FAFAFA] dark:bg-[#050505]'
                        : 'border-black/[0.1] dark:border-white/[0.12] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <CreditCard className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-xs">Card or Cash Terminal</p>
                      <p className="text-[11px] text-[#6E6E6E] dark:text-[#8E8E8E] mt-0.5 leading-relaxed">
                        Pay with Uzcard, Humo, Visa or Mastercard via mobile terminal on delivery.
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column (4 cols) */}
            <div className="lg:col-span-4 space-y-6">
              <div className="rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] p-6 border border-black/[0.12] dark:border-white/[0.14]">
                <h3 className="text-sm font-bold uppercase tracking-[0.14em] pb-3 border-b border-black/[0.1] dark:border-white/[0.12] mb-4">
                  Bag Summary ({items.reduce((acc, i) => acc + i.quantity, 0)} items)
                </h3>

                <div className="space-y-3 max-h-64 overflow-y-auto pr-1 mb-4 divide-y divide-black/[0.08] dark:divide-white/[0.08]">
                  {items.map((item) => (
                    <div key={item.id} className="pt-3 first:pt-0 flex items-center gap-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-12 h-16 rounded-lg object-cover bg-[#FAFAFA] dark:bg-[#050505] shrink-0"
                      />
                      <div className="flex-1 min-w-0 text-xs">
                        <p className="font-semibold truncate">{item.name}</p>
                        <p className="text-[11px] text-[#6E6E6E] dark:text-[#8E8E8E]">
                          {item.color} / {item.size} × {item.quantity}
                        </p>
                        <p className="font-semibold mt-0.5 tabular-nums">
                          {formatCurrency(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5 text-xs pt-4 border-t border-black/[0.1] dark:border-white/[0.12]">
                  <div className="flex justify-between text-[#6E6E6E] dark:text-[#8E8E8E]">
                    <span>Items Subtotal</span>
                    <span className="font-semibold text-[#0A0A0A] dark:text-white tabular-nums">
                      {formatCurrency(summary.subtotal)}
                    </span>
                  </div>

                  {summary.discount > 0 && (
                    <div className="flex justify-between text-emerald-500">
                      <span>Promotional Discount</span>
                      <span className="font-semibold tabular-nums">-{formatCurrency(summary.discount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-[#6E6E6E] dark:text-[#8E8E8E]">
                    <span>Delivery Dispatch</span>
                    <span className="font-semibold text-[#0A0A0A] dark:text-white tabular-nums">
                      {computedDeliveryFee === 0 ? 'FREE' : formatCurrency(computedDeliveryFee)}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-black/[0.15] dark:border-white/[0.18] flex justify-between items-baseline">
                    <span className="font-bold text-xs uppercase tracking-[0.16em]">Estimated Total</span>
                    <span className="text-xl font-bold tabular-nums">
                      {formatCurrency(Math.max(0, summary.subtotal - summary.discount + computedDeliveryFee))}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-6 w-full py-4 rounded-lg bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] hover:opacity-85 disabled:opacity-45 text-[11px] font-bold uppercase tracking-[0.18em] transition-opacity flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Reserving Stock &amp; Placing Order...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>Confirm &amp; Place Order</span>
                    </>
                  )}
                </button>

                <div className="mt-4 flex items-center justify-center gap-2 text-[10px] text-[#6E6E6E] dark:text-[#8E8E8E] text-center">
                  <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Real-time inventory lock &amp; secure data transmission.</span>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
