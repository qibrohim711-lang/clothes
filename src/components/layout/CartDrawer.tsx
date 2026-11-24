import React from 'react';
import { Link } from 'react-router-dom';
import { X, Trash2, ArrowRight, ShoppingBag, ShieldCheck } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/formatters';

export const CartDrawer: React.FC = () => {
  const {
    items,
    isCartDrawerOpen,
    closeCartDrawer,
    updateQuantity,
    removeFromCart,
    summary,
    totalItemCount,
  } = useCart();

  if (!isCartDrawerOpen) return null;

  const progressPercent = Math.min(
    100,
    Math.round((summary.subtotal / summary.freeShippingThreshold) * 100)
  );

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-fade-in">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#111111]/60 backdrop-blur-xs transition-opacity"
        onClick={closeCartDrawer}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-[#E5E5E5]">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#111111]" />
              <h2 className="font-serif text-lg font-semibold text-[#111111]">
                Shopping Bag ({totalItemCount})
              </h2>
            </div>
            <button
              onClick={closeCartDrawer}
              className="p-1.5 text-[#767676] hover:text-[#111111] transition-colors"
              aria-label="Close bag drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress Indicator */}
          <div className="bg-[#F8F8F8] px-5 py-3 border-b border-[#E5E5E5]">
            <div className="flex items-center justify-between text-xs mb-1.5">
              {summary.hasFreeShipping ? (
                <span className="font-semibold text-emerald-700 flex items-center gap-1">
                  You've unlocked Complimentary Express Shipping!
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
          <div className="flex-1 overflow-y-auto p-5 divide-y divide-[#E5E5E5]">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-12">
                <div className="w-16 h-16 bg-[#F8F8F8] flex items-center justify-center text-[#767676] mb-4 border border-[#E5E5E5]">
                  <ShoppingBag className="w-8 h-8 stroke-[1.5]" />
                </div>
                <h3 className="font-serif text-lg font-medium text-[#111111] mb-1">
                  Your bag is empty
                </h3>
                <p className="text-xs text-[#767676] max-w-[240px] mb-6 font-light">
                  Explore our modern tailoring, Italian wool coats, and fine cashmere.
                </p>
                <Link
                  to="/catalog"
                  onClick={closeCartDrawer}
                  className="px-6 py-3 bg-[#111111] hover:bg-[#222222] text-white text-xs font-semibold tracking-wider uppercase transition-colors"
                >
                  Explore Catalog
                </Link>
              </div>
            ) : (
              items.map((item) => (
                <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex gap-4">
                  {/* Image */}
                  <Link
                    to={`/product/${item.slug}`}
                    onClick={closeCartDrawer}
                    className="w-20 h-24 bg-[#F8F8F8] shrink-0 border border-[#E5E5E5] overflow-hidden"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover object-center"
                    />
                  </Link>

                  {/* Info */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/product/${item.slug}`}
                          onClick={closeCartDrawer}
                          className="font-serif text-sm font-medium text-[#111111] hover:text-[#C5A46D] line-clamp-1 transition-colors"
                        >
                          {item.name}
                        </Link>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-[#767676] hover:text-red-600 p-0.5 transition-colors"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2 mt-1 text-xs text-[#767676]">
                        <span className="flex items-center gap-1">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-[#E5E5E5]"
                            style={{ backgroundColor: item.colorHex }}
                          />
                          {item.color}
                        </span>
                        <span>•</span>
                        <span>Size: <strong className="text-[#111111] font-medium">{item.size}</strong></span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      {/* Quantity */}
                      <div className="flex items-center border border-[#E5E5E5] h-7">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="px-2 text-[#767676] hover:bg-[#F8F8F8] text-xs"
                        >
                          -
                        </button>
                        <span className="px-2 text-xs font-semibold text-[#111111]">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="px-2 text-[#767676] hover:bg-[#F8F8F8] text-xs"
                          disabled={item.quantity >= item.maxStock}
                        >
                          +
                        </button>
                      </div>

                      {/* Price */}
                      <div className="text-right">
                        <span className="text-sm font-semibold text-[#111111]">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                        {item.quantity > 1 && (
                          <div className="text-[10px] text-[#767676]">
                            {formatCurrency(item.price)} each
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Checkout Summary */}
          {items.length > 0 && (
            <div className="p-5 border-t border-[#E5E5E5] bg-[#F8F8F8] space-y-3">
              <div className="space-y-1.5 text-xs text-[#333333]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-[#111111]">
                    {formatCurrency(summary.subtotal)}
                  </span>
                </div>
                {summary.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount</span>
                    <span>-{formatCurrency(summary.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>
                    {summary.hasFreeShipping ? (
                      <span className="text-emerald-700 font-medium">FREE</span>
                    ) : (
                      formatCurrency(summary.shipping)
                    )}
                  </span>
                </div>
                <div className="flex justify-between font-serif text-base font-bold text-[#111111] pt-2 border-t border-[#E5E5E5]">
                  <span>Estimated Total</span>
                  <span>{formatCurrency(summary.total)}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <Link
                  to="/cart"
                  onClick={closeCartDrawer}
                  className="w-full flex items-center justify-center py-3 px-4 border border-[#111111] text-[#111111] text-xs font-semibold tracking-wider uppercase hover:bg-white transition-colors"
                >
                  View Full Bag
                </Link>
                <Link
                  to="/cart?step=checkout"
                  onClick={closeCartDrawer}
                  className="w-full flex items-center justify-center gap-1.5 py-3 px-4 bg-[#111111] hover:bg-[#222222] text-white text-xs font-semibold tracking-wider uppercase transition-colors"
                >
                  <span>Checkout</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-[10px] text-[#767676] pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C5A46D]" />
                <span>30-Day in-store returns & secure checkout</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
