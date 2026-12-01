import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Heart, ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { useToast } from '../context/ToastContext';
import { branchesAPI, productsAPI } from '../services/api';
import { Branch } from '../types';
import { formatCurrency } from '../utils/formatters';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { LUXURY_EASE } from '../components/common/EkonMotion';

export const CartPage: React.FC = () => {
  const {
    items,
    updateQuantity,
    removeFromCart,
    summary,
    totalItemCount,
    selectedBranchId,
    setSelectedBranchId,
  } = useCart();
  const { toggleFavorite } = useFavorites();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [branches, setBranches] = useState<Branch[]>([]);

  useEffect(() => {
    let isMounted = true;
    branchesAPI
      .getAll()
      .then((data) => {
        if (isMounted && data) setBranches(data);
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  const activeBranch = branches.find((b) => b._id === selectedBranchId) || branches[0];

  const handleMoveToWishlist = async (productId: string, cartItemId: string) => {
    try {
      const res = await productsAPI.getBySlug(productId);
      if (res.product) {
        toggleFavorite(res.product);
        removeFromCart(cartItemId);
      }
    } catch {
      showToast({ type: 'error', title: 'Error', message: 'Unable to move item.' });
    }
  };

  return (
    <div className="bg-[#FAFAFA] dark:bg-[#050505] text-[#0A0A0A] dark:text-white min-h-screen py-8 sm:py-12 transition-colors duration-300">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <Breadcrumbs items={[{ label: 'Shopping Bag' }]} />

        <div className="mt-6 mb-10 border-b border-black/[0.12] dark:border-white/[0.14] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] uppercase">
            Shopping Bag
          </h1>
          <span className="text-[11px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E] tabular-nums">
            {totalItemCount} {totalItemCount === 1 ? 'Item' : 'Items'}
          </span>
        </div>

        {items.length === 0 ? (
          <div className="py-24 text-center rounded-2xl border border-black/[0.12] dark:border-white/[0.14] bg-[#F2F2F0]/50 dark:bg-[#111111]/60">
            <p className="text-xs uppercase tracking-[0.2em] font-semibold mb-3">Your Shopping Bag Is Empty</p>
            <p className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E] mb-8 font-light">
              Discover seasonal tailoring, cashmere, and leather editions.
            </p>
            <Link
              to="/catalog?gender=Women"
              className="inline-block px-8 py-4 rounded-lg bg-[#0A0A0A] text-[#FFFFFF] dark:bg-white dark:text-[#050505] text-[11px] uppercase tracking-[0.18em] font-bold hover:opacity-85 transition-opacity"
            >
              Explore Women
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left Items Column */}
            <div className="lg:col-span-8 divide-y divide-black/[0.1] dark:divide-white/[0.1] border-y border-black/[0.12] dark:border-white/[0.14]">
              <AnimatePresence initial={false}>
                {items.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.35, ease: LUXURY_EASE }}
                    className="py-6 flex gap-5 overflow-hidden"
                  >
                    <Link
                      to={`/product/${item.slug}`}
                      className="w-24 sm:w-28 aspect-[3/4] rounded-xl bg-[#F2F2F0] dark:bg-[#111111] shrink-0 overflow-hidden border border-black/[0.08] dark:border-white/[0.12]"
                    >
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </Link>

                    <div className="flex-1 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <Link
                            to={`/product/${item.slug}`}
                            className="text-sm font-medium hover:opacity-70 transition-opacity"
                          >
                            {item.name}
                          </Link>
                          <p className="text-[11px] text-[#6E6E6E] dark:text-[#8E8E8E] mt-1">
                            {item.color} / Size {item.size}
                          </p>
                        </div>

                        <span className="text-sm font-semibold tabular-nums">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
                        <div className="flex items-center rounded-lg border border-black/[0.12] dark:border-white/[0.14] h-8 overflow-hidden">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="px-3 h-full text-xs hover:bg-black/5 dark:hover:bg-white/10"
                          >
                            −
                          </button>
                          <span className="px-3 text-xs tabular-nums font-medium">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            disabled={item.quantity >= item.maxStock}
                            className="px-3 h-full text-xs hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30"
                          >
                            +
                          </button>
                        </div>

                        <div className="flex items-center gap-5 text-[10px] uppercase tracking-[0.16em] text-[#6E6E6E] dark:text-[#8E8E8E]">
                          <button
                            onClick={() => handleMoveToWishlist(item.productId, item.id)}
                            className="inline-flex items-center gap-1 hover:text-current transition-colors"
                          >
                            <Heart className="w-3 h-3" strokeWidth={1.45} />
                            <span>Save</span>
                          </button>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="inline-flex items-center gap-1 hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="w-3 h-3" strokeWidth={1.45} />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Right Summary Column */}
            <div className="lg:col-span-4 rounded-2xl border border-black/[0.12] dark:border-white/[0.14] p-6 sm:p-8 space-y-6 bg-[#F2F2F0] dark:bg-[#111111]">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#6E6E6E] dark:text-[#8E8E8E] block">
                Order Summary
              </span>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#6E6E6E] dark:text-[#8E8E8E]">Subtotal</span>
                  <span className="tabular-nums font-semibold">{formatCurrency(summary.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6E6E6E] dark:text-[#8E8E8E]">Shipping</span>
                  <span className="tabular-nums font-semibold">
                    {summary.hasFreeShipping ? 'Complimentary' : formatCurrency(summary.shipping)}
                  </span>
                </div>
                <div className="pt-4 border-t border-black/[0.12] dark:border-white/[0.14] flex justify-between items-baseline">
                  <span className="text-[11px] uppercase tracking-[0.18em] font-semibold">
                    Estimated Total
                  </span>
                  <span className="text-lg font-bold tabular-nums">
                    {formatCurrency(summary.subtotal + (summary.hasFreeShipping ? 0 : summary.shipping))}
                  </span>
                </div>
              </div>

              {/* Preferred Salon Selection */}
              <div className="pt-4 border-t border-black/[0.12] dark:border-white/[0.14] space-y-2">
                <label className="text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E] block">
                  Fulfillment Salon
                </label>
                <select
                  value={selectedBranchId}
                  onChange={(e) => setSelectedBranchId(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-black/[0.12] dark:border-white/[0.14] bg-[#FAFAFA] dark:bg-[#050505] text-xs font-medium outline-none"
                >
                  {branches.map((b) => (
                    <option key={b._id} value={b._id}>
                      {b.name}
                    </option>
                  ))}
                </select>
                {activeBranch && (
                  <p className="text-[10px] text-[#6E6E6E] dark:text-[#8E8E8E]">{activeBranch.address}</p>
                )}
              </div>

              <motion.button
                whileTap={{ scale: 0.99 }}
                onClick={() => navigate('/checkout')}
                className="w-full py-4 rounded-lg bg-[#0A0A0A] text-[#FFFFFF] dark:bg-white dark:text-[#050505] hover:opacity-85 text-[11px] uppercase tracking-[0.2em] font-bold inline-flex items-center justify-center gap-2 transition-opacity"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </motion.button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
