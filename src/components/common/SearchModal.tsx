import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight, Loader2 } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { productsAPI } from '../../services/api';
import { Product } from '../../types';
import { formatCurrency, getCategoryName } from '../../utils/formatters';
import { LUXURY_EASE } from '../common/MotionPrimitives';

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
          className="fixed inset-0 z-50 bg-[#0A0A0A]/45 backdrop-blur-xs flex flex-col items-stretch"
        >
          <motion.div
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ duration: 0.45, ease: LUXURY_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-[#FFFFFF] border-b border-[#E6E6E4]"
          >
            <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-6 sm:py-8">
              <form
                onSubmit={handleSearchAll}
                className="flex items-center border-b border-[#0A0A0A] pb-3.5 gap-4"
              >
                <Search className="w-4 h-4 text-[#0A0A0A] shrink-0" strokeWidth={1.35} />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="SEARCH PIECES, SILHOUETTES OR COLLECTIONS..."
                  className="w-full bg-transparent text-xs sm:text-sm tracking-[0.14em] uppercase text-[#0A0A0A] placeholder:text-[#737373] focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="text-[10px] uppercase tracking-[0.16em] text-[#737373] hover:text-[#0A0A0A]"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1 text-[#0A0A0A] hover:opacity-60 transition-opacity"
                  aria-label="Close search"
                >
                  <X className="w-5 h-5" strokeWidth={1.35} />
                </button>
              </form>

              <div className="pt-6 max-h-[60vh] overflow-y-auto">
                {!query.trim() ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-[10px] uppercase tracking-[0.18em] text-[#737373] mr-2">
                      Popular Queries
                    </span>
                    {curatedTerms.map((term) => (
                      <button
                        key={term}
                        onClick={() => setQuery(term)}
                        className="px-3.5 py-1.5 border border-[#E6E6E4] hover:border-[#0A0A0A] text-[11px] uppercase tracking-[0.14em] text-[#1A1A1A] transition-colors"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                ) : searching ? (
                  <div className="py-10 flex justify-center">
                    <Loader2 className="w-5 h-5 animate-spin text-[#0A0A0A]" />
                  </div>
                ) : results.length > 0 ? (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-[#737373]">
                      <span>Results ({results.length})</span>
                      <button
                        onClick={handleSearchAll}
                        className="text-[#0A0A0A] font-medium inline-flex items-center gap-1.5 editorial-underline"
                      >
                        <span>View All Results</span>
                        <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.35} />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {results.map((product) => (
                        <div
                          key={product._id}
                          onClick={() => handleSelectProduct(product.slug)}
                          className="flex items-center gap-4 p-2 border border-transparent hover:border-[#E6E6E4] cursor-pointer transition-colors group"
                        >
                          <img
                            src={product.images[0]}
                            alt={product.name}
                            className="w-16 aspect-[3/4] object-cover bg-[#F4F4F2] shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <span className="text-[10px] uppercase tracking-[0.16em] text-[#737373] block">
                              {getCategoryName(product.categoryId)}
                            </span>
                            <h4 className="text-xs font-medium text-[#1A1A1A] truncate mt-0.5">
                              {product.name}
                            </h4>
                            <div className="mt-1 text-xs">
                              {product.discountPrice ? (
                                <span className="flex items-center gap-2">
                                  <span className="text-[#991B1B] font-medium">
                                    {formatCurrency(product.discountPrice)}
                                  </span>
                                  <span className="line-through text-[#737373]">
                                    {formatCurrency(product.price)}
                                  </span>
                                </span>
                              ) : (
                                <span className="text-[#0A0A0A]">{formatCurrency(product.price)}</span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="py-8 text-xs text-[#737373] tracking-wide">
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
