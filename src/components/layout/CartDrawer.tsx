import React from 'react';
import { Link } from 'react-router-dom';
import { X, Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/formatters';
import { LUXURY_EASE } from '../common/MotionPrimitives';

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

  const progressPercent =
    summary.freeShippingThreshold > 0
      ? Math.min(100, Math.round((summary.subtotal / summary.freeShippingThreshold) * 100))
      : 100;

  return (
    <AnimatePresence>
      {isCartDrawerOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: LUXURY_EASE }}
          className="fixed inset-0 z-50 overflow-hidden"
        >
          <div
            className="absolute inset-0 bg-[#0A0A0A]/45 backdrop-blur-xs"
            onClick={closeCartDrawer}
          />

          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.5, ease: LUXURY_EASE }}
              className="w-screen max-w-md bg-[#FFFFFF] border-l border-[#E6E6E4] flex flex-col"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-[#E6E6E4]">
                <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#0A0A0A]">
                  Shopping Bag ({totalItemCount})
                </span>
                <button
                  onClick={closeCartDrawer}
                  className="p-1 text-[#0A0A0A] hover:opacity-60 transition-opacity"
                  aria-label="Close bag drawer"
                >
                  <X className="w-5 h-5" strokeWidth={1.35} />
                </button>
              </div>

              {/* Minimal Shipping Threshold Indicator */}
              {summary.freeShippingThreshold > 0 && (
                <div className="px-6 py-3.5 bg-[#F4F4F2] border-b border-[#E6E6E4] text-[11px]">
                  <div className="flex items-center justify-between text-[#1A1A1A] mb-2">
                    {summary.hasFreeShipping ? (
                      <span className="uppercase tracking-[0.14em] font-medium">
                        Complimentary Express Shipping Unlocked
                      </span>
                    ) : (
                      <span>
                        Add <strong>{formatCurrency(summary.amountNeededForFreeShipping)}</strong> for complimentary shipping
                      </span>
                    )}
                    <span className="tabular-nums text-[#737373]">{progressPercent}%</span>
                  </div>
                  <div className="w-full bg-[#E6E6E4] h-[1px] overflow-hidden">
                    <div
                      className="h-full bg-[#0A0A0A] transition-all duration-500"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Items List */}
              <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#E6E6E4]">
                {items.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center py-12">
                    <ShoppingBag className="w-7 h-7 text-[#737373] mb-4" strokeWidth={1.1} />
                    <p className="text-xs uppercase tracking-[0.18em] text-[#0A0A0A] font-medium mb-2">
                      Your Bag Is Empty
                    </p>
                    <p className="text-xs text-[#737373] max-w-[240px] mb-8 font-light">
                      Explore seasonal outerwear, fine knitwear, and structured tailoring.
                    </p>
                    <Link
                      to="/catalog?gender=Women"
                      onClick={closeCartDrawer}
                      className="px-7 py-3.5 bg-[#0A0A0A] text-[#FFFFFF] text-[11px] uppercase tracking-[0.18em] font-medium hover:bg-[#1A1A1A] transition-colors"
                    >
                      Explore Women
                    </Link>
                  </div>
                ) : (
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.35, ease: LUXURY_EASE }}
                        className="py-5 first:pt-2 last:pb-2 flex gap-4 overflow-hidden"
                      >
                        <Link
                          to={`/product/${item.slug}`}
                          onClick={closeCartDrawer}
                          className="w-20 aspect-[3/4] bg-[#F4F4F2] shrink-0 overflow-hidden"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover object-center"
                          />
                        </Link>

                        <div className="flex-1 flex flex-col justify-between min-w-0">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                to={`/product/${item.slug}`}
                                onClick={closeCartDrawer}
                                className="text-xs font-medium text-[#1A1A1A] hover:opacity-60 line-clamp-1 transition-opacity"
                              >
                                {item.name}
                              </Link>
                              <button
                                onClick={() => removeFromCart(item.id)}
                                className="text-[#737373] hover:text-[#991B1B] p-0.5 transition-colors shrink-0"
                                aria-label="Remove item"
                              >
                                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.35} />
                              </button>
                            </div>

                            <p className="text-[11px] text-[#737373] mt-1">
                              {item.color} / Size {item.size}
                            </p>
                          </div>

                          <div className="flex items-center justify-between mt-3">
                            <div className="flex items-center border border-[#E6E6E4] h-7">
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                className="px-2.5 text-[#1A1A1A] hover:bg-[#F4F4F2] text-xs h-full"
                              >
                                −
                              </button>
                              <span className="px-2.5 text-[11px] font-medium tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="px-2.5 text-[#1A1A1A] hover:bg-[#F4F4F2] text-xs h-full disabled:opacity-30"
                                disabled={item.quantity >= item.maxStock}
                              >
                                +
                              </button>
                            </div>

                            <span className="text-xs font-medium text-[#0A0A0A] tabular-nums">
                              {formatCurrency(item.price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                )}
              </div>

              {/* Footer */}
              {items.length > 0 && (
                <div className="p-6 border-t border-[#E6E6E4] bg-[#FFFFFF] space-y-4">
                  <div className="flex justify-between items-baseline text-xs">
                    <span className="uppercase tracking-[0.16em] text-[#737373]">Subtotal</span>
                    <span className="text-sm font-medium text-[#0A0A0A] tabular-nums">
                      {formatCurrency(summary.subtotal)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      to="/cart"
                      onClick={closeCartDrawer}
                      className="py-3.5 border border-[#0A0A0A] text-[#0A0A0A] text-center text-[11px] uppercase tracking-[0.18em] font-medium hover:bg-[#F4F4F2] transition-colors"
                    >
                      View Bag
                    </Link>
                    <Link
                      to="/checkout"
                      onClick={closeCartDrawer}
                      className="py-3.5 bg-[#0A0A0A] text-[#FFFFFF] text-[11px] uppercase tracking-[0.18em] font-medium hover:bg-[#1A1A1A] transition-colors inline-flex items-center justify-center gap-1.5"
                    >
                      <span>Checkout</span>
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.35} />
                    </Link>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
