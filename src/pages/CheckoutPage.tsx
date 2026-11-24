import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, ShieldCheck, CheckCircle2, ArrowRight, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/formatters';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

export const CheckoutPage: React.FC = () => {
  const { items, summary, clearCart } = useCart();

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');

  const [formData, setFormData] = useState({
    firstName: 'Eleanor',
    lastName: 'Vance',
    email: 'eleanor.vance@atelier-client.com',
    address: '450 Lexington Avenue, Suite 2200',
    city: 'New York',
    state: 'NY',
    zip: '10017',
    deliveryMethod: 'express',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fakeOrder = `STY-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderNumber(fakeOrder);
    setIsSubmitted(true);
    clearCart();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isSubmitted) {
    return (
      <div className="bg-[#F8F8F8] min-h-[80vh] py-16 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white p-8 sm:p-10 border border-[#E5E5E5] text-center shadow-xl">
          <div className="w-16 h-16 bg-emerald-50 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-200">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block mb-1">
            Order Confirmed
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#111111] mb-2">
            Thank You, {formData.firstName}
          </h1>
          <p className="text-xs text-[#767676] mb-6 leading-relaxed font-light">
            Your tailored order <strong className="text-[#111111] font-semibold">#{orderNumber}</strong> has been logged in our retail inventory system. A private dispatch notification will follow.
          </p>

          <div className="p-4 bg-[#F8F8F8] border border-[#E5E5E5] text-left text-xs space-y-2 mb-6">
            <div className="flex justify-between text-[#767676]">
              <span>Delivery Address:</span>
              <span className="font-semibold text-[#111111]">{formData.city}, {formData.state}</span>
            </div>
            <div className="flex justify-between text-[#767676]">
              <span>Boutique Pickup:</span>
              <span className="font-semibold text-[#111111]">Flagship Soho Available</span>
            </div>
          </div>

          <Link
            to="/catalog"
            className="inline-flex items-center justify-center gap-2 w-full py-3.5 bg-[#111111] hover:bg-[#222222] text-white text-xs font-semibold tracking-wider uppercase transition-colors"
          >
            <span>Return to Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-[#F8F8F8] min-h-[70vh] py-16 flex flex-col items-center justify-center px-4 text-center">
        <h2 className="font-serif text-2xl font-bold text-[#111111] mb-2">Your Bag is Empty</h2>
        <p className="text-xs text-[#767676] mb-6">Add pieces to your bag before proceeding to checkout.</p>
        <Link
          to="/catalog"
          className="px-6 py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider"
        >
          Explore Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#F8F8F8] py-8 sm:py-12 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: 'Bag', href: '/cart' }, { label: 'Checkout' }]} />

        <div className="mt-4 mb-8">
          <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block mb-1">
            Week 3 Architecture Preview
          </span>
          <h1 className="font-serif text-3xl font-bold text-[#111111]">
            Checkout & Atelier Dispatch
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Shipping Details Form (7 Cols) */}
          <div className="lg:col-span-7 bg-white p-6 sm:p-8 border border-[#E5E5E5] shadow-xs">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E5E5E5]">
              <h2 className="font-serif text-lg font-bold text-[#111111] flex items-center gap-2">
                <Truck className="w-5 h-5 text-[#C5A46D]" />
                <span>Shipping Address</span>
              </h2>
              <span className="text-[10px] text-[#767676] uppercase tracking-wider">Step 1 of 2</span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#111111] block mb-1">First Name</label>
                  <input
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full bg-[#F8F8F8] border border-[#E5E5E5] p-2.5 text-xs focus:outline-none focus:border-[#111111]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#111111] block mb-1">Last Name</label>
                  <input
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full bg-[#F8F8F8] border border-[#E5E5E5] p-2.5 text-xs focus:outline-none focus:border-[#111111]"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#111111] block mb-1">Email for Dispatch Updates</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-[#F8F8F8] border border-[#E5E5E5] p-2.5 text-xs focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#111111] block mb-1">Street Address</label>
                <input
                  type="text"
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full bg-[#F8F8F8] border border-[#E5E5E5] p-2.5 text-xs focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-[#111111] block mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full bg-[#F8F8F8] border border-[#E5E5E5] p-2.5 text-xs focus:outline-none focus:border-[#111111]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#111111] block mb-1">State</label>
                  <input
                    type="text"
                    required
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full bg-[#F8F8F8] border border-[#E5E5E5] p-2.5 text-xs focus:outline-none focus:border-[#111111]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#111111] block mb-1">ZIP Code</label>
                  <input
                    type="text"
                    required
                    value={formData.zip}
                    onChange={(e) => setFormData({ ...formData, zip: e.target.value })}
                    className="w-full bg-[#F8F8F8] border border-[#E5E5E5] p-2.5 text-xs focus:outline-none focus:border-[#111111]"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#E5E5E5]">
                <button
                  type="submit"
                  className="w-full py-4 bg-[#111111] hover:bg-[#222222] text-white text-xs font-semibold tracking-wider uppercase flex items-center justify-center gap-2 transition-colors shadow-md"
                >
                  <Lock className="w-4 h-4" />
                  <span>Place Atelier Order • {formatCurrency(summary.total)}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Items Summary (5 Cols) */}
          <div className="lg:col-span-5 bg-white p-6 sm:p-7 border border-[#E5E5E5] space-y-4 shadow-xs">
            <h3 className="font-serif text-base font-bold text-[#111111] pb-3 border-b border-[#E5E5E5]">
              Order Summary ({items.length} items)
            </h3>

            <div className="divide-y divide-[#E5E5E5] max-h-72 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="py-3 flex gap-3 text-xs">
                  <img src={item.image} alt={item.name} className="w-12 h-16 object-cover border border-[#E5E5E5]" />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-serif font-medium text-[#111111] truncate">{item.name}</h4>
                    <p className="text-[11px] text-[#767676]">{item.color} • {item.size} • Qty {item.quantity}</p>
                    <p className="font-semibold text-[#111111] mt-1">{formatCurrency(item.price * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#E5E5E5] space-y-2 text-xs text-[#333333]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatCurrency(summary.subtotal)}</span>
              </div>
              {summary.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Savings</span>
                  <span>-{formatCurrency(summary.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{summary.hasFreeShipping ? 'FREE' : formatCurrency(summary.shipping)}</span>
              </div>
              <div className="flex justify-between font-serif text-base font-bold text-[#111111] pt-3 border-t border-[#E5E5E5]">
                <span>Total</span>
                <span>{formatCurrency(summary.total)}</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#767676] pt-2">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C5A46D]" />
              <span>Simulated Week 3 Checkout Flow</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
