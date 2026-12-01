import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight, Loader2 } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { productsAPI } from '../../services/api';
import { Product } from '../../types';
import { formatCurrency, getCategoryName } from '../../utils/formatters';
import { useLanguage } from '../../context/LanguageContext';
import { LUXURY_EASE } from '../common/EkonMotion';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [searching, setSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { t } = useLanguage();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 120);
    } else {
      setQuery('');
      setResults([]);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const q = query.trim();
    let isMounted = true;
    setSearching(true);

    const timer = setTimeout(() => {
      productsAPI
        .getAll({ search: q, limit: 6 })
        .then((res) => {
          if (isMounted) {
            setResults((res.products || []).slice(0, 6));
          }
        })
        .catch(() => {
          if (isMounted) setResults([]);
        })
        .finally(() => {
          if (isMounted) setSearching(false);
        });
    }, 180);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [query]);

  const handleSelectProduct = (slug: string) => {
    navigate(`/product/${slug}`);
    onClose();
  };

  const handleSearchAll = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/catalog?q=${encodeURIComponent(query.trim())}`);
    onClose();
  };

  const curatedTerms = ['Overcoat', 'Cashmere', 'Blazer', 'Tote', 'Boots', 'Silk'];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: LUXURY_EASE }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex flex-col items-stretch p-3 sm:p-6"
        >
          <motion.div
            initial={{ y: -28, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ duration: 0.4, ease: LUXURY_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[1440px] mx-auto rounded-2xl bg-[#FAFAFA] dark:bg-[#111111] text-[#0A0A0A] dark:text-white border border-black/[0.12] dark:border-white/[0.14] shadow-2xl overflow-hidden"
          >
            <div className="px-5 sm:px-8 lg:px-10 py-6 sm:py-8">
              <form
                onSubmit={handleSearchAll}
                className="flex items-center border-b border-black/[0.16] dark:border-white/[0.18] pb-3.5 gap-4"
              >
                <Search className="w-4 h-4 shrink-0" strokeWidth={1.45} />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.nav.searchPlaceholder}
                  className="w-full bg-transparent text-xs sm:text-sm tracking-[0.14em] uppercase placeholder:text-[#6E6E6E] dark:placeholder:text-[#8E8E8E] focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="px-2.5 py-1 rounded-lg text-[10px] uppercase tracking-[0.16em] text-[#6E6E6E] dark:text-[#8E8E8E] hover:text-current"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                  aria-label="Close search"
                >
                  <X className="w-4 h-4" strokeWidth={1.45} />
                </button>
              </form>

              <div className="pt-6 max-h-[60vh] overflow-y-auto">
                {!query.trim() ? (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E] mr-2">
                      Popular Queries
                    </span>
                    {curatedTerms.map((term) => (
                      <button
                        key={term}
                        onClick={() => setQuery(term)}
                        className="px-3.5 py-1.5 rounded-lg border border-black/[0.12] dark:border-white/[0.14] hover:border-[#0A0A0A] dark:hover:border-white text-[11px] uppercase tracking-[0.14em] transition-colors"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                ) : searching ? (
                  <div className="py-10 flex justify-center">
                    <Loader2 className="w-5 h-5 animate-spin" />
                  </div>
                ) : results.length > 0 ? (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-[#6E6E6E] dark:text-[#8E8E8E]">
                      <span>Results ({results.length})</span>
                      <button
                        onClick={handleSearchAll}
                        className="text-[#0A0A0A] dark:text-white font-medium inline-flex items-center gap-1.5 editorial-underline"
                      >
                        <span>View All Results</span>
                        <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.45} />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {results.map((product) => (
                        <div
                          key={product._id}
                          onClick={() => handleSelectProduct(product.slug)}
                          className="flex items-center gap-4 p-2.5 rounded-xl border border-transparent hover:border-black/[0.12] dark:hover:border-white/[0.14] hover:bg-[#F2F2F0] dark:hover:bg-white/[0.04] cursor-pointer transition-colors group"
                        >
                          <img
                            src={product.images[0]}
                            alt={product.name}
                            className="w-16 aspect-[3/4] rounded-lg object-cover bg-[#F2F2F0] dark:bg-[#050505] shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <span className="text-[10px] uppercase tracking-[0.16em] text-[#6E6E6E] dark:text-[#8E8E8E] block">
                              {getCategoryName(product.categoryId)}
                            </span>
                            <h4 className="text-xs font-medium truncate mt-0.5">
                              {product.name}
                            </h4>
                            <div className="mt-1 text-xs">
                              {product.discountPrice ? (
                                <span className="flex items-center gap-2">
                                  <span className="text-[#991B1B] dark:text-red-400 font-medium">
                                    {formatCurrency(product.discountPrice)}
                                  </span>
                                  <span className="line-through text-[#6E6E6E] dark:text-[#8E8E8E]">
                                    {formatCurrency(product.price)}
                                  </span>
                                </span>
                              ) : (
                                <span className="font-medium">{formatCurrency(product.price)}</span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="py-8 text-xs text-[#6E6E6E] dark:text-[#8E8E8E] tracking-wide">
                    No matching silhouettes found for "{query}".
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
