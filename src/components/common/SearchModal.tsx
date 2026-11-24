import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight, TrendingUp } from 'lucide-react';
import { mockProducts } from '../../data/mockData';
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

    const q = query.toLowerCase().trim();
    let isMounted = true;

    productsAPI.getAll({ search: q, limit: 6 }).then((res) => {
      if (isMounted) {
        if (res.products && res.products.length > 0) {
          setResults(res.products.slice(0, 6));
        } else {
          // Client-side fallback
          const filtered = mockProducts.filter((product) => {
            const matchName = product.name.toLowerCase().includes(q);
            const matchBrand = product.brand.toLowerCase().includes(q);
            const matchDesc = product.description.toLowerCase().includes(q);
            const matchCategory = getCategoryName(product.categoryId).toLowerCase().includes(q);
            return matchName || matchBrand || matchDesc || matchCategory;
          });
          setResults(filtered.slice(0, 6));
        }
      }
    });

    return () => {
      isMounted = false;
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
            className="text-[10px] font-semibold text-[#767676] hover:text-[#111111] px-2 py-1 bg-[#F8F8F8] border border-[#E5E5E5]"
          >
            ESC
          </button>
        </form>

        {/* Content */}
        <div className="max-h-[60vh] overflow-y-auto p-4 sm:p-6">
          {query ? (
            results.length > 0 ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-semibold text-[#767676] uppercase tracking-wider">
                  <span>Results ({results.length})</span>
                  <button
                    onClick={handleSearchAll}
                    className="text-[#C5A46D] hover:underline flex items-center gap-1"
                  >
                    <span>View all matching products</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {results.map((product) => (
                    <div
                      key={product._id}
                      onClick={() => handleSelectProduct(product.slug)}
                      className="group flex gap-3 p-2 border border-[#E5E5E5] hover:border-[#111111] bg-white cursor-pointer transition-all"
                    >
                      <div className="w-16 h-20 bg-[#F8F8F8] overflow-hidden shrink-0 border border-[#E5E5E5]">
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <div className="flex flex-col justify-center flex-1 min-w-0">
                        <span className="text-[9px] uppercase font-bold tracking-widest text-[#C5A46D]">
                          {product.brand}
                        </span>
                        <h4 className="font-serif text-xs font-medium text-[#111111] group-hover:text-[#C5A46D] transition-colors line-clamp-1">
                          {product.name}
                        </h4>
                        <div className="mt-1 text-xs font-bold text-[#111111]">
                          {formatCurrency(product.discountPrice || product.price)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-[#767676]">
                <p className="text-sm">No items found matching "{query}"</p>
                <p className="text-xs text-[#767676] mt-1">
                  Try searching for keywords like "cashmere", "wool", "shirt", or "boots".
                </p>
              </div>
            )
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#767676] uppercase tracking-wider">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Popular Searches</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {popularSearches.map((term) => (
                  <button
                    key={term}
                    onClick={() => setQuery(term)}
                    className="px-3 py-1.5 bg-[#F8F8F8] hover:bg-[#E5E5E5] text-xs font-medium text-[#333333] transition-colors"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
