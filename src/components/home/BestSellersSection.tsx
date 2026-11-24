import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { mockProducts } from '../../data/mockData';
import { productsAPI } from '../../services/api';
import { ProductCard } from '../common/ProductCard';
import { Product } from '../../types';

interface SectionProps {
  onQuickView?: (product: Product) => void;
}

export const BestSellersSection: React.FC<SectionProps> = ({ onQuickView }) => {
  const [products, setProducts] = useState<Product[]>(mockProducts);

  useEffect(() => {
    let isMounted = true;
    productsAPI.getAll({ isBestSeller: 'true', limit: 8 }).then((res) => {
      if (isMounted && res.products && res.products.length > 0) {
        setProducts(res.products);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);

  return (
    <section className="py-20 bg-[#F8F8F8] border-b border-[#E5E5E5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10">
          <div>
            <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block mb-1">
              Client Favorites
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#111111] tracking-tight">
              Best Sellers
            </h2>
          </div>
          <Link
            to="/catalog?sort=best-selling"
            className="mt-3 sm:mt-0 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#111111] hover:text-[#C5A46D] transition-colors"
          >
            <span>View All Best Sellers</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.map((product) => (
            <ProductCard key={product._id} product={product} onQuickView={onQuickView} />
          ))}
        </div>
      </div>
    </section>
  );
};
