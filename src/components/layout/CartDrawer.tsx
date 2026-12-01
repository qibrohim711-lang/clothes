import React from 'react';
import { Link } from 'react-router-dom';
import { X, Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { formatCurrency } from '../../utils/formatters';
import { LUXURY_EASE } from '../common/EkonMotion';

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
  const { t } = useLanguage();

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
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={closeCartDrawer}
          />

          <div className="fixed inset-y-3 right-3 max-w-full flex pl-6">
            <motion.div
              initial={{ x: '105%' }}
              animate={{ x: 0 }}
              exit={{ x: '105%' }}
              transition={{ duration: 0.5, ease: LUXURY_EASE }}
              className="w-screen max-w-md rounded-2xl bg-[#FAFAFA] dark:bg-[#111111] text-[#0A0A0A] dark:text-white border border-black/[0.12] dark:border-white/[0.14] shadow-2xl flex flex-col overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-black/[0.12] dark:border-white/[0.14]">
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em]">
                  {t.nav.bag} ({totalItemCount})
                </span>
                <button
                  onClick={closeCartDrawer}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                  aria-label="Close bag drawer"
                >
                  <X className="w-4 h-4" strokeWidth={1.45} />
                </button>
              </div>

              {/* Minimal Shipping Threshold Indicator */}
              {summary.freeShippingThreshold > 0 && (
                <div className="px-6 py-3.5 bg-[#F2F2F0] dark:bg-[#050505] border-b border-black/[0.12] dark:border-white/[0.14] text-[11px]">
                  <div className="flex items-center justify-between mb-2">
                    {summary.hasFreeShipping ? (
                      <span className="uppercase tracking-[0.14em] font-medium">
                        Complimentary Express Shipping Unlocked
                      </span>
                    ) : (
                      <span className="text-[#6E6E6E] dark:text-[#8E8E8E]">
                        Add <strong className="text-[#0A0A0A] dark:text-white">{formatCurrency(summary.amountNeededForFreeShipping)}</strong> for complimentary shipping
                      </span>
                    )}
                    <span className="tabular-nums text-[#6E6E6E] dark:text-[#8E8E8E]">{progressPercent}%</span>
                  </div>
                  <div className="w-full bg-black/[0.1] dark:bg-white/[0.14] h-[2px] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0A0A0A] dark:bg-white transition-all duration-500"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Items List */}
              <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-black/[0.1] dark:divide-white/[0.1]">
                {items.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center py-12">
                    <ShoppingBag className="w-7 h-7 text-[#6E6E6E] dark:text-[#8E8E8E] mb-4" strokeWidth={1.2} />
                    <p className="text-xs uppercase tracking-[0.18em] font-semibold mb-2">
                      Your Bag Is Empty
                    </p>
                    <p className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E] max-w-[240px] mb-8 font-light">
                      Explore seasonal outerwear, fine knitwear, and structured tailoring.
                    </p>
                    <Link
                      to="/catalog?gender=Women"
                      onClick={closeCartDrawer}
                      className="px-7 py-3.5 rounded-lg bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] text-[11px] uppercase tracking-[0.18em] font-bold hover:opacity-85 transition-opacity"
                    >
                      {t.hero.shopWomen}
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
                          className="w-20 aspect-[3/4] rounded-xl bg-[#F2F2F0] dark:bg-[#050505] shrink-0 overflow-hidden"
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
                                className="text-xs font-medium hover:opacity-70 line-clamp-1 transition-opacity"
                              >
                                {item.name}
                              </Link>
                              <button
                                onClick={() => removeFromCart(item.id)}
                                className="text-[#6E6E6E] dark:text-[#8E8E8E] hover:text-red-500 p-0.5 transition-colors shrink-0"
                                aria-label="Remove item"
                              >
                                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.4} />
                              </button>
                            </div>

                            <p className="text-[11px] text-[#6E6E6E] dark:text-[#8E8E8E] mt-1">
                              {item.color} / Size {item.size}
                            </p>
                          </div>

                          <div className="flex items-center justify-between mt-3">
                            <div className="flex items-center rounded-lg border border-black/[0.12] dark:border-white/[0.14] h-7 overflow-hidden">
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                className="px-2.5 hover:bg-black/5 dark:hover:bg-white/10 text-xs h-full"
                              >
                                −
                              </button>
                              <span className="px-2.5 text-[11px] font-medium tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="px-2.5 hover:bg-black/5 dark:hover:bg-white/10 text-xs h-full disabled:opacity-30"
                                disabled={item.quantity >= item.maxStock}
                              >
                                +
                              </button>
                            </div>

                            <span className="text-xs font-semibold tabular-nums">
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
                <div className="p-6 border-t border-black/[0.12] dark:border-white/[0.14] bg-[#F2F2F0] dark:bg-[#050505] space-y-4">
                  <div className="flex justify-between items-baseline text-xs">
                    <span className="uppercase tracking-[0.16em] text-[#6E6E6E] dark:text-[#8E8E8E]">Subtotal</span>
                    <span className="text-sm font-semibold tabular-nums">
                      {formatCurrency(summary.subtotal)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      to="/cart"
                      onClick={closeCartDrawer}
                      className="py-3.5 rounded-lg border border-black/[0.2] dark:border-white/[0.2] text-center text-[11px] uppercase tracking-[0.16em] font-semibold hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                    >
                      View Bag
                    </Link>
                    <Link
                      to="/checkout"
                      onClick={closeCartDrawer}
                      className="py-3.5 rounded-lg bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] text-[11px] uppercase tracking-[0.16em] font-bold hover:opacity-85 transition-opacity inline-flex items-center justify-center gap-1.5"
                    >
                      <span>Checkout</span>
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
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
