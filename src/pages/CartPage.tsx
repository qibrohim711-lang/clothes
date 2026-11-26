import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Heart, ArrowRight, ShieldCheck, ShoppingBag, Tag, Store, MapPin } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { useToast } from '../context/ToastContext';
import { branchesAPI, productsAPI } from '../services/api';
import { Branch } from '../types';
import { formatCurrency } from '../utils/formatters';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { EmptyState } from '../components/common/EmptyState';

export const CartPage: React.FC = () => {
  const {
    items,
    updateQuantity,
    removeFromCart,
    appliedPromo,
    applyPromo,
    removePromo,
    summary,
    totalItemCount,
    selectedBranchId,
    setSelectedBranchId,
  } = useCart();
  const { toggleFavorite } = useFavorites();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [promoInput, setPromoInput] = useState('');
  const [branches, setBranches] = useState<Branch[]>([]);

  useEffect(() => {
    let isMounted = true;
    branchesAPI.getAll().then((data) => {
      if (isMounted && data) {
        setBranches(data);
      }
    }).catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  const activeBranch = branches.find((b) => b._id === selectedBranchId) || branches[0];

  const progressPercent = Math.min(
    100,
    Math.round((summary.subtotal / summary.freeShippingThreshold) * 100)
  );

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;

    const result = applyPromo(promoInput);
    if (!result.success) {
      showToast({
        type: 'error',
        title: 'Promotion Error',
        message: result.message,
      });
    } else {
      setPromoInput('');
    }
  };

  const handleMoveToWishlist = async (productId: string, cartItemId: string) => {
    try {
      const res = await productsAPI.getBySlug(productId);
      if (res.product) {
        toggleFavorite(res.product);
        removeFromCart(cartItemId);
      }
    } catch {
      showToast({ type: 'error', title: 'Unavailable', message: 'Could not move item to wishlist.' });
    }
  };

  return (
    <div className="bg-[#F8F8F8] py-6 sm:py-10 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: 'Shopping Bag' }]} />

        <div className="mt-4 mb-8">
          <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block mb-1">
            Atelier Checkout
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#111111] tracking-tight">
            Shopping Bag ({totalItemCount})
          </h1>
          <p className="text-xs text-[#767676] mt-1 font-light">
            Review your tailored selections and proceed to boutique pickup or express courier dispatch.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="bg-white p-12 border border-[#E5E5E5] shadow-xs">
            <EmptyState
              icon={ShoppingBag}
              title="Your shopping bag is empty"
              description="Explore our latest collection of double-faced wool coats, Mongolian cashmere, and fine Italian footwear."
              actionText="Continue Shopping"
              actionHref="/catalog"
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Items Column (8 Cols) */}
            <div className="lg:col-span-8 space-y-6">
              {/* Free Shipping Banner */}
              <div className="bg-white p-5 border border-[#E5E5E5] shadow-xs">
                <div className="flex items-center justify-between text-xs mb-2">
                  {summary.hasFreeShipping ? (
                    <span className="font-semibold text-emerald-800">
                      You've unlocked Complimentary Express Delivery!
                    </span>
                  ) : (
                    <span className="text-[#333333]">
                      Add <strong className="text-[#111111] font-semibold">{formatCurrency(summary.amountNeededForFreeShipping)}</strong> more for Free Shipping
                    </span>
                  )}
                  <span className="font-bold text-[#111111]">{progressPercent}%</span>
                </div>
                <div className="w-full bg-[#E5E5E5] h-1.5 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      summary.hasFreeShipping ? 'bg-emerald-600' : 'bg-[#C5A46D]'
                    }`}
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Items List */}
              <div className="bg-white border border-[#E5E5E5] divide-y divide-[#E5E5E5] shadow-xs">
                {items.map((item) => (
                  <div key={item.id} className="p-6 flex flex-col sm:flex-row gap-5">
                    {/* Image */}
                    <Link
                      to={`/product/${item.slug}`}
                      className="w-24 sm:w-28 aspect-[3/4] overflow-hidden bg-[#F8F8F8] border border-[#E5E5E5] shrink-0"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover object-center"
                      />
                    </Link>

                    {/* Details */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <Link
                            to={`/product/${item.slug}`}
                            className="font-serif text-lg font-medium text-[#111111] hover:text-[#C5A46D] transition-colors line-clamp-1"
                          >
                            {item.name}
                          </Link>
                          <div className="text-right">
                            <span className="font-serif text-base font-bold text-[#111111]">
                              {formatCurrency(item.price * item.quantity)}
                            </span>
                            {item.quantity > 1 && (
                              <div className="text-[10px] text-[#767676]">
                                {formatCurrency(item.price)} each
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Variants info */}
                        <div className="flex items-center gap-3 mt-2 text-xs text-[#767676]">
                          <span className="flex items-center gap-1.5">
                            <span
                              className="w-3 h-3 rounded-full border border-[#E5E5E5]"
                              style={{ backgroundColor: item.colorHex }}
                            />
                            {item.color}
                          </span>
                          <span>•</span>
                          <span>
                            Size: <strong className="text-[#111111]">{item.size}</strong>
                          </span>
                          <span>•</span>
                          <span className="text-emerald-700 font-medium">In Stock</span>
                        </div>
                      </div>

                      {/* Quantity & Actions Bar */}
                      <div className="flex items-center justify-between pt-4 mt-4 border-t border-[#F8F8F8]">
                        {/* Quantity Counter */}
                        <div className="flex items-center border border-[#E5E5E5] h-9 bg-white">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="px-3 text-[#767676] hover:bg-[#F8F8F8] text-xs font-semibold"
                            aria-label="Decrease quantity"
                          >
                            -
                          </button>
                          <span className="px-3 text-xs font-bold text-[#111111]">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="px-3 text-[#767676] hover:bg-[#F8F8F8] text-xs font-semibold"
                            disabled={item.quantity >= item.maxStock}
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>

                        {/* Save for Later & Remove */}
                        <div className="flex items-center gap-4 text-xs">
                          <button
                            onClick={() => handleMoveToWishlist(item.productId, item.id)}
                            className="flex items-center gap-1 text-[#767676] hover:text-[#111111] transition-colors"
                          >
                            <Heart className="w-3.5 h-3.5 text-[#767676]" />
                            <span className="hidden sm:inline">Save for Later</span>
                          </button>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="flex items-center gap-1 text-[#767676] hover:text-red-600 transition-colors"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Remove</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Summary Column (4 Cols) */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white p-6 sm:p-7 border border-[#E5E5E5] shadow-xs space-y-5">
                <h3 className="font-serif text-lg font-bold text-[#111111] pb-3 border-b border-[#E5E5E5]">
                  Order Summary
                </h3>

                <div className="space-y-3 text-xs text-[#333333]">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-semibold text-[#111111]">
                      {formatCurrency(summary.subtotal)}
                    </span>
                  </div>

                  {summary.discount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Total Discount Saved</span>
                      <span>-{formatCurrency(summary.discount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span>
                      {summary.hasFreeShipping ? (
                        <span className="text-emerald-700 font-semibold">FREE</span>
                      ) : (
                        formatCurrency(summary.shipping)
                      )}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span>Estimated Tax (8.875%)</span>
                    <span>{formatCurrency(summary.estimatedTax)}</span>
                  </div>

                  <div className="flex justify-between font-serif text-lg font-bold text-[#111111] pt-4 border-t border-[#E5E5E5]">
                    <span>Estimated Final Total</span>
                    <span>{formatCurrency(summary.total)}</span>
                  </div>
                </div>

                {/* Promo Code Form */}
                <div className="pt-3 border-t border-[#E5E5E5]">
                  {appliedPromo ? (
                    <div className="flex items-center justify-between p-3 bg-[#F8F4EE] border border-[#C5A46D] text-xs">
                      <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4 text-[#C5A46D]" />
                        <div>
                          <strong className="font-bold text-[#111111]">{appliedPromo.code}</strong>
                          <span className="block text-[10px] text-[#767676]">{appliedPromo.description}</span>
                        </div>
                      </div>
                      <button
                        onClick={removePromo}
                        className="text-[#C5A46D] hover:underline font-semibold text-[11px]"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyPromo} className="flex gap-2">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Coupon (e.g. STYLE10)"
                        className="flex-1 px-3 py-2 text-xs bg-[#F8F8F8] border border-[#E5E5E5] focus:outline-none focus:border-[#111111] uppercase"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 bg-[#111111] hover:bg-[#222222] text-white text-xs font-semibold uppercase tracking-wider transition-colors shrink-0"
                      >
                        Apply
                      </button>
                    </form>
                  )}
                </div>

                {/* Fulfillment Boutique Selection */}
                <div className="pt-3 border-t border-[#E5E5E5] space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#111111]">
                    <span className="flex items-center gap-1.5">
                      <Store className="w-3.5 h-3.5 text-[#C5A46D]" />
                      <span>Fulfillment Salon</span>
                    </span>
                    <span className="text-[10px] text-[#767676] uppercase tracking-wider font-normal">
                      Stock Origin
                    </span>
                  </div>
                  <select
                    value={selectedBranchId}
                    onChange={(e) => setSelectedBranchId(e.target.value)}
                    className="w-full text-xs p-2 bg-[#F8F8F8] border border-[#E5E5E5] focus:border-[#111111] focus:ring-0 outline-hidden font-medium"
                  >
                    {branches.map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                  {activeBranch && (
                    <p className="text-[10px] text-[#767676] flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#C5A46D] shrink-0" />
                      <span className="truncate">{activeBranch.address}</span>
                    </p>
                  )}
                </div>

                {/* "Proceed to Checkout" button */}
                <button
                  onClick={() => navigate('/checkout')}
                  className="w-full py-4 bg-[#111111] hover:bg-[#222222] text-white text-xs font-semibold tracking-wider uppercase transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#767676] pt-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#C5A46D]" />
                  <span>Complimentary returns & secure checkout</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
