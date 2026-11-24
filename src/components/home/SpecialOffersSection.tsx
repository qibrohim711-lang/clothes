import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Tag } from 'lucide-react';
import { mockProducts } from '../../data/mockData';
import { productsAPI } from '../../services/api';
import { ProductCard } from '../common/ProductCard';
import { Product } from '../../types';

interface SectionProps {
  onQuickView?: (product: Product) => void;
}

export const SpecialOffersSection: React.FC<SectionProps> = ({ onQuickView }) => {
  const [products, setProducts] = useState<Product[]>(mockProducts);

  useEffect(() => {
    let isMounted = true;
    productsAPI.getAll({ discountOnly: 'true', limit: 8 }).then((res) => {
      if (isMounted && res.products && res.products.length > 0) {
        setProducts(res.products);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const discountedProducts = products.filter((p) => p.discountPrice !== undefined && p.discountPrice !== null).slice(0, 4);

  return (
    <section className="py-20 bg-white border-b border-[#E5E5E5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10">
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] mb-1">
              <Tag className="w-3.5 h-3.5" />
              <span>Private Archive Privileges</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#111111] tracking-tight">
              Special Offers & Seasonal Archive
            </h2>
          </div>
          <Link
            to="/catalog?sale=true"
            className="mt-3 sm:mt-0 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#111111] hover:text-[#C5A46D] transition-colors"
          >
            <span>View All Sale Pieces</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {discountedProducts.map((product) => (
            <ProductCard key={product._id} product={product} onQuickView={onQuickView} />
          ))}
        </div>
      </div>
    </section>
  );
};
