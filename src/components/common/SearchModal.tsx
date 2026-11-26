import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight, TrendingUp, Loader2 } from 'lucide-react';
import { productsAPI } from '../../services/api';
import { Product } from '../../types';
import { formatCurrency, getCategoryName } from '../../utils/formatters';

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
      setTimeout(() => inputRef.current?.focus(), 100);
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
    }, 200);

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

  if (!isOpen) return null;

  const popularSearches = ['Overcoat', 'Cashmere', 'Blazer', 'Tote Bag', 'Chelsea Boots', 'Silk Dress'];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#111111]/70 backdrop-blur-xs p-4 sm:p-6 md:p-20 flex justify-center items-start animate-fade-in">
      <div
        className="w-full max-w-2xl bg-white shadow-2xl border border-[#E5E5E5] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Bar Input */}
        <form onSubmit={handleSearchAll} className="relative flex items-center p-4 border-b border-[#E5E5E5]">
          <Search className="w-5 h-5 text-[#767676] mr-3 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by Product Name or Brand (e.g. Overcoat, STYLESTORE Atelier)..."
            className="w-full bg-transparent text-sm sm:text-base text-[#111111] placeholder:text-[#767676] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 text-[#767676] hover:text-[#111111] mr-2"
              aria-label="Clear query"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#767676] hover:text-[#111111] text-xs font-medium border border-[#E5E5E5] rounded-sm"
          >
            ESC
          </button>
        </form>

        {/* Results Area */}
        <div className="p-5 max-h-[65vh] overflow-y-auto">
          {!query.trim() ? (
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#767676] mb-3">
                <TrendingUp className="w-3.5 h-3.5 text-[#C5A46D]" />
                <span>Trending Searches</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {popularSearches.map((term) => (
                  <button
                    key={term}
                    onClick={() => setQuery(term)}
                    className="px-3 py-1.5 bg-[#F8F8F8] hover:bg-[#111111] hover:text-white text-xs text-[#333333] border border-[#E5E5E5] transition-colors"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          ) : searching ? (
            <div className="py-10 flex items-center justify-center">
              <Loader2 className="w-5 h-5 animate-spin text-[#C5A46D]" />
            </div>
          ) : results.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-[#767676]">
                <span>Instant Matches ({results.length})</span>
                <button
                  onClick={handleSearchAll}
                  className="font-semibold text-[#111111] hover:text-[#C5A46D] flex items-center gap-1 transition-colors"
                >
                  <span>View All Results</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="divide-y divide-[#F0F0F0]">
                {results.map((product) => (
                  <div
                    key={product._id}
                    onClick={() => handleSelectProduct(product.slug)}
                    className="flex items-center gap-4 py-3 hover:bg-[#F8F8F8] px-2 cursor-pointer transition-colors group"
                  >
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-12 h-16 object-cover bg-[#F8F8F8] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] uppercase tracking-wider text-[#767676] block">
                        {product.brand} • {getCategoryName(product.categoryId)}
                      </span>
                      <h4 className="font-serif text-sm font-medium text-[#111111] group-hover:text-[#C5A46D] truncate transition-colors">
                        {product.name}
                      </h4>
                    </div>
                    <div className="text-right shrink-0">
                      {product.discountPrice ? (
                        <div className="flex flex-col items-end">
                          <span className="text-xs font-semibold text-[#C5A46D]">
                            {formatCurrency(product.discountPrice)}
                          </span>
                          <span className="text-[10px] line-through text-[#767676]">
                            {formatCurrency(product.price)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs font-semibold text-[#111111]">
                          {formatCurrency(product.price)}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="py-10 text-center">
              <p className="text-sm text-[#333333] font-medium">No pieces found for "{query}"</p>
              <p className="text-xs text-[#767676] mt-1">
                Try searching for another garment, material, or browse our catalog.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
