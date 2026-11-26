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
import { mockBranches } from '../data/mockData';
import { formatCurrency } from '../utils/formatters';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

export const CheckoutPage: React.FC = () => {
  const { items, summary, clearCart, selectedBranchId, setSelectedBranchId } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [branches, setBranches] = useState<Branch[]>(mockBranches);
  const [deliveryConfig, setDeliveryConfig] = useState({ fee: 15, freeThreshold: 200 });
  const [deliveryMethod, setDeliveryMethod] = useState<'courier' | 'pickup'>('courier');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'cod'>('cod');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Completed order state for confirmation screen
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  // Form Fields
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || 'Tashkent',
    notes: '',
  });

  // Populate branches
  useEffect(() => {
    let isMounted = true;
    branchesAPI
      .getAll()
      .then((data) => {
        if (isMounted && data && data.length > 0) {
          setBranches(data);
          // If selectedBranchId is not valid, set to first branch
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
      .catch(() => {
        // Fallback to default delivery fee
      });
    return () => {
      isMounted = false;
    };
  }, [selectedBranchId, setSelectedBranchId]);

  // Sync user details when auth loaded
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
    } catch (err: any) {
      console.error('Order submission error:', err);
      const apiMsg =
        err?.response?.data?.message ||
        err?.message ||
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

  // Order Confirmation Screen
  if (completedOrder) {
    return (
      <div className="bg-[#F8F8F8] min-h-[85vh] py-16 flex items-center justify-center px-4">
        <div className="max-w-xl w-full bg-white p-8 sm:p-12 border border-[#E5E5E5] shadow-xl text-center animate-fade-in">
          <div className="w-16 h-16 bg-[#111111] text-[#C5A46D] rounded-full flex items-center justify-center mx-auto mb-5 border-2 border-[#C5A46D]">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block mb-1">
            Confirmed & Reserved
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#111111] mb-2">
            Thank You, {completedOrder.customerName}
          </h1>
          <p className="text-xs text-[#767676] mb-6 leading-relaxed font-light">
            Your tailored atelier order <strong className="text-[#111111] font-semibold">#{completedOrder.orderNumber}</strong> has been confirmed and reserved in real-time retail inventory.
          </p>

          <div className="p-5 bg-[#F8F8F8] border border-[#E5E5E5] text-left text-xs space-y-3 mb-8">
            <div className="flex justify-between items-center text-[#767676] pb-2 border-b border-[#E5E5E5]">
              <span>Order Number:</span>
              <span className="font-mono font-bold text-[#111111]">{completedOrder.orderNumber}</span>
            </div>
            <div className="flex justify-between text-[#767676]">
              <span>Fulfillment Salon:</span>
              <span className="font-semibold text-[#111111]">
                {typeof completedOrder.branchId === 'object' && completedOrder.branchId !== null
                  ? completedOrder.branchId.name
                  : activeBranch?.name || 'STYLESTORE Flagship'}
              </span>
            </div>
            <div className="flex justify-between text-[#767676]">
              <span>Delivery Method:</span>
              <span className="font-semibold text-[#111111] capitalize">
                {completedOrder.deliveryMethod === 'courier' ? 'Express Courier Dispatch' : 'Boutique Salon Pickup'}
              </span>
            </div>
            {completedOrder.address && (
              <div className="flex justify-between text-[#767676]">
                <span>Destination:</span>
                <span className="font-semibold text-[#111111] text-right">
                  {completedOrder.address}, {completedOrder.city}
                </span>
              </div>
            )}
            <div className="flex justify-between text-[#767676]">
              <span>Payment Protocol:</span>
              <span className="font-semibold text-[#111111] uppercase">
                {completedOrder.paymentMethod.replace(/_/g, ' ')} ({completedOrder.paymentStatus})
              </span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-[#E5E5E5] text-sm">
              <span className="font-bold text-[#111111]">Total Amount:</span>
              <span className="font-bold text-[#111111]">{formatCurrency(completedOrder.totalPrice)}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              to="/orders"
              className="inline-flex items-center justify-center gap-2 py-3.5 bg-[#111111] hover:bg-[#222222] text-white text-xs font-semibold tracking-wider uppercase transition-colors"
            >
              <span>View My Orders</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/catalog"
              className="inline-flex items-center justify-center gap-2 py-3.5 bg-white hover:bg-[#F8F8F8] border border-[#111111] text-[#111111] text-xs font-semibold tracking-wider uppercase transition-colors"
            >
              <span>Continue Shopping</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Empty Bag Guard
  if (items.length === 0) {
    return (
      <div className="bg-[#F8F8F8] min-h-[75vh] py-16 flex flex-col items-center justify-center px-4 text-center">
        <div className="w-16 h-16 bg-white border border-[#E5E5E5] flex items-center justify-center text-[#767676] mb-4">
          <Store className="w-7 h-7" />
        </div>
        <h2 className="font-serif text-2xl font-bold text-[#111111] mb-2">Your Shopping Bag is Empty</h2>
        <p className="text-xs text-[#767676] mb-6 max-w-sm">
          Please select pieces from our seasonal collections before entering checkout.
        </p>
        <Link
          to="/catalog"
          className="px-8 py-3.5 bg-[#111111] text-white text-xs font-semibold uppercase tracking-widest hover:bg-[#222222] transition-colors"
        >
          Explore Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#F8F8F8] py-8 sm:py-12 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: 'Bag', href: '/cart' }, { label: 'Checkout & Reservation' }]} />

        <div className="mt-4 mb-8">
          <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block mb-1">
            Secure Order Protocol
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#111111] tracking-tight">
            Checkout & Dispatch
          </h1>
          <p className="text-xs text-[#767676] mt-1 font-light">
            Real-time atomic stock reservation across STYLESTORE retail boutiques and fulfillment centers.
          </p>
        </div>

        {/* Authentication Notice if Guest */}
        {!isAuthenticated && (
          <div className="mb-8 p-4 bg-amber-50 border border-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-amber-800 shrink-0" />
              <div className="text-xs text-amber-900">
                <span className="font-bold">Returning client? </span>
                <span>Sign in for express checkout, pre-filled addresses, and order history tracking.</span>
              </div>
            </div>
            <Link
              to="/login?redirect=/checkout"
              className="inline-flex items-center gap-1 text-xs font-bold text-amber-950 uppercase tracking-wider underline hover:text-black shrink-0"
            >
              <span>Sign In / Register</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmitOrder}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column (8 cols): Fulfillment Details */}
            <div className="lg:col-span-8 space-y-6">
              {/* Step 1: Fulfillment Salon Selection */}
              <div className="bg-white p-6 border border-[#E5E5E5] shadow-xs">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#F0F0F0]">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-[#111111] text-[#C5A46D] text-[11px] font-bold flex items-center justify-center">
                      1
                    </span>
                    <h2 className="text-sm font-bold uppercase tracking-wider text-[#111111]">
                      Fulfillment Salon & Branch
                    </h2>
                  </div>
                  <span className="text-[11px] text-[#767676]">Inventory Origin</span>
                </div>

                <div className="space-y-3">
                  <label className="block text-xs font-semibold text-[#111111]">
                    Select Dedicated Branch Salon
                  </label>
                  <select
                    value={selectedBranchId}
                    onChange={(e) => setSelectedBranchId(e.target.value)}
                    className="w-full text-xs p-3 bg-white border border-[#E5E5E5] focus:border-[#111111] focus:ring-0 outline-hidden font-medium"
                  >
                    {branches.map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.name} — {b.address} ({b.phone})
                      </option>
                    ))}
                  </select>

                  {activeBranch && (
                    <div className="p-3 bg-[#F8F8F8] border border-[#E5E5E5] flex items-start gap-2.5 text-xs text-[#767676]">
                      <MapPin className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-[#111111]">{activeBranch.name}</p>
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

              {/* Step 2: Delivery Method */}
              <div className="bg-white p-6 border border-[#E5E5E5] shadow-xs">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#F0F0F0]">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-[#111111] text-[#C5A46D] text-[11px] font-bold flex items-center justify-center">
                      2
                    </span>
                    <h2 className="text-sm font-bold uppercase tracking-wider text-[#111111]">
                      Delivery Protocol
                    </h2>
                  </div>
                  <span className="text-[11px] text-[#767676]">Dispatch Type</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('courier')}
                    className={`p-4 border text-left flex flex-col justify-between transition-all ${
                      deliveryMethod === 'courier'
                        ? 'border-[#111111] bg-white ring-1 ring-[#111111]'
                        : 'border-[#E5E5E5] bg-[#F8F8F8] hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-2">
                      <div className="flex items-center gap-2 font-semibold text-xs text-[#111111]">
                        <Truck className="w-4 h-4 text-[#C5A46D]" />
                        <span>Express Courier</span>
                      </div>
                      <span className="text-xs font-bold text-[#111111]">
                        {summary.hasFreeShipping ? 'FREE' : '$15.00'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#767676] leading-relaxed">
                      White-glove doorstep delivery within 24–48 hours across the metropolitan area.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('pickup')}
                    className={`p-4 border text-left flex flex-col justify-between transition-all ${
                      deliveryMethod === 'pickup'
                        ? 'border-[#111111] bg-white ring-1 ring-[#111111]'
                        : 'border-[#E5E5E5] bg-[#F8F8F8] hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-2">
                      <div className="flex items-center gap-2 font-semibold text-xs text-[#111111]">
                        <Store className="w-4 h-4 text-[#C5A46D]" />
                        <span>Boutique Pickup</span>
                      </div>
                      <span className="text-xs font-bold text-emerald-700">COMPLIMENTARY</span>
                    </div>
                    <p className="text-[11px] text-[#767676] leading-relaxed">
                      Collect in person at our {activeBranch?.name || 'Flagship'} salon within 2 hours.
                    </p>
                  </button>
                </div>
              </div>

              {/* Step 3: Customer Information & Delivery Address */}
              <div className="bg-white p-6 border border-[#E5E5E5] shadow-xs">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#F0F0F0]">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-[#111111] text-[#C5A46D] text-[11px] font-bold flex items-center justify-center">
                      3
                    </span>
                    <h2 className="text-sm font-bold uppercase tracking-wider text-[#111111]">
                      Client Information & Destination
                    </h2>
                  </div>
                  <span className="text-[11px] text-[#767676]">Contact Details</span>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#767676] mb-1 font-semibold">
                        First Name *
                      </label>
                      <input
                        type="text"
                        name="firstName"
                        required
                        value={formData.firstName}
                        onChange={handleInputChange}
                        placeholder="e.g. Aziz"
                        className="w-full text-xs p-3 bg-white border border-[#E5E5E5] focus:border-[#111111] outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#767676] mb-1 font-semibold">
                        Last Name *
                      </label>
                      <input
                        type="text"
                        name="lastName"
                        required
                        value={formData.lastName}
                        onChange={handleInputChange}
                        placeholder="e.g. Rakhimov"
                        className="w-full text-xs p-3 bg-white border border-[#E5E5E5] focus:border-[#111111] outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#767676] mb-1 font-semibold">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      required
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="+998 90 123 45 67"
                      className="w-full text-xs p-3 bg-white border border-[#E5E5E5] focus:border-[#111111] outline-hidden"
                    />
                  </div>

                  {deliveryMethod === 'courier' && (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] uppercase tracking-wider text-[#767676] mb-1 font-semibold">
                            Street Address *
                          </label>
                          <input
                            type="text"
                            name="address"
                            required={deliveryMethod === 'courier'}
                            value={formData.address}
                            onChange={handleInputChange}
                            placeholder="Amir Temur Avenue, 45, Apt 12"
                            className="w-full text-xs p-3 bg-white border border-[#E5E5E5] focus:border-[#111111] outline-hidden"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] uppercase tracking-wider text-[#767676] mb-1 font-semibold">
                            City *
                          </label>
                          <input
                            type="text"
                            name="city"
                            required={deliveryMethod === 'courier'}
                            value={formData.city}
                            onChange={handleInputChange}
                            placeholder="Tashkent"
                            className="w-full text-xs p-3 bg-white border border-[#E5E5E5] focus:border-[#111111] outline-hidden"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#767676] mb-1 font-semibold">
                      Order Notes & Special Instructions (Optional)
                    </label>
                    <textarea
                      name="notes"
                      rows={2}
                      value={formData.notes}
                      onChange={handleInputChange}
                      placeholder="Special packaging, preferred delivery hours, or gate security code..."
                      className="w-full text-xs p-3 bg-white border border-[#E5E5E5] focus:border-[#111111] outline-hidden resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Step 4: Payment Protocol */}
              <div className="bg-white p-6 border border-[#E5E5E5] shadow-xs">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#F0F0F0]">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-[#111111] text-[#C5A46D] text-[11px] font-bold flex items-center justify-center">
                      4
                    </span>
                    <h2 className="text-sm font-bold uppercase tracking-wider text-[#111111]">
                      Payment Settlement
                    </h2>
                  </div>
                  <span className="text-[11px] text-[#767676]">Flexible Options</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`p-4 border text-left flex items-start gap-3 transition-all ${
                      paymentMethod === 'cod'
                        ? 'border-[#111111] bg-white ring-1 ring-[#111111]'
                        : 'border-[#E5E5E5] bg-[#F8F8F8] hover:bg-white'
                    }`}
                  >
                    <Banknote className="w-5 h-5 text-[#C5A46D] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-xs text-[#111111]">
                        {deliveryMethod === 'courier' ? 'Cash on Delivery (COD)' : 'Pay on Boutique Pickup'}
                      </p>
                      <p className="text-[11px] text-[#767676] mt-0.5 leading-relaxed">
                        Inspect items upon arrival and settle with the courier or salon specialist.
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cash')}
                    className={`p-4 border text-left flex items-start gap-3 transition-all ${
                      paymentMethod === 'cash'
                        ? 'border-[#111111] bg-white ring-1 ring-[#111111]'
                        : 'border-[#E5E5E5] bg-[#F8F8F8] hover:bg-white'
                    }`}
                  >
                    <CreditCard className="w-5 h-5 text-[#C5A46D] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-xs text-[#111111]">Card or Cash Terminal</p>
                      <p className="text-[11px] text-[#767676] mt-0.5 leading-relaxed">
                        Pay with Uzcard, Humo, Visa or Mastercard via mobile terminal on delivery.
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column (4 cols): Order Summary & Confirm Button */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white p-6 border border-[#E5E5E5] shadow-xs">
                <h3 className="font-serif text-lg font-bold text-[#111111] pb-3 border-b border-[#F0F0F0] mb-4">
                  Bag Summary ({items.reduce((acc, i) => acc + i.quantity, 0)} items)
                </h3>

                {/* Items Mini List */}
                <div className="space-y-3 max-h-64 overflow-y-auto pr-1 mb-4 divide-y divide-[#F8F8F8]">
                  {items.map((item) => (
                    <div key={item.id} className="pt-3 first:pt-0 flex items-center gap-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-12 h-16 object-cover bg-stone-100 shrink-0 border border-[#E5E5E5]"
                      />
                      <div className="flex-1 min-w-0 text-xs">
                        <p className="font-semibold text-[#111111] truncate">{item.name}</p>
                        <p className="text-[11px] text-[#767676]">
                          {item.color} / {item.size} × {item.quantity}
                        </p>
                        <p className="font-semibold text-[#111111] mt-0.5">
                          {formatCurrency(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pricing calculations */}
                <div className="space-y-2.5 text-xs pt-4 border-t border-[#F0F0F0]">
                  <div className="flex justify-between text-[#767676]">
                    <span>Items Subtotal</span>
                    <span className="font-semibold text-[#111111]">{formatCurrency(summary.subtotal)}</span>
                  </div>

                  {summary.discount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Promotional Discount</span>
                      <span className="font-semibold">-{formatCurrency(summary.discount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-[#767676]">
                    <span>Delivery Dispatch</span>
                    <span className="font-semibold text-[#111111]">
                      {computedDeliveryFee === 0 ? 'FREE' : formatCurrency(computedDeliveryFee)}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-[#111111] flex justify-between items-baseline">
                    <span className="font-bold text-sm text-[#111111] uppercase tracking-wider">
                      Estimated Total
                    </span>
                    <span className="font-serif text-xl font-bold text-[#111111]">
                      {formatCurrency(Math.max(0, summary.subtotal - summary.discount + computedDeliveryFee))}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-6 w-full py-4 bg-[#111111] hover:bg-[#222222] disabled:bg-[#767676] text-white text-xs font-semibold uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#C5A46D]" />
                      <span>Reserving Stock & Placing Order...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5 text-[#C5A46D]" />
                      <span>Confirm & Place Order</span>
                    </>
                  )}
                </button>

                <div className="mt-4 flex items-center justify-center gap-2 text-[10px] text-[#767676] text-center">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Real-time inventory lock & secure data transmission.</span>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
