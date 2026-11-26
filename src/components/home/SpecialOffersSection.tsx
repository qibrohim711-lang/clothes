import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { productsAPI } from '../../services/api';
import { ProductCard } from '../common/ProductCard';
import { Product } from '../../types';
import { TextReveal, EditorialLink, StaggerGrid, StaggerItem, FadeInUp } from '../common/MotionPrimitives';

interface SectionProps {
  onQuickView?: (product: Product) => void;
}

export const SpecialOffersSection: React.FC<SectionProps> = ({ onQuickView }) => {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    let isMounted = true;
    productsAPI
      .getAll({ discountOnly: 'true', limit: 8 })
      .then((res) => {
        if (isMounted && res.products) setProducts(res.products);
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  const discountedProducts = products
    .filter((p) => p.discountPrice !== undefined && p.discountPrice !== null && p.discountPrice < p.price)
    .slice(0, 4);

  return (
    <section className="py-20 md:py-28 bg-[#F4F4F2] border-b border-[#E6E6E4]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-16">
        {/* Minimalist Campaign Banner */}
        <FadeInUp>
          <div className="bg-[#FFFFFF] border border-[#E6E6E4] p-8 sm:p-14 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-xl space-y-3">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#991B1B] font-medium block">
                Private Archive Sale
              </span>
              <TextReveal>
                <h2 className="text-3xl sm:text-4xl font-light tracking-[-0.02em] text-[#0A0A0A]">
                  Seasonal <span className="font-serif italic">Editions</span>
                </h2>
              </TextReveal>
              <p className="text-xs sm:text-sm text-[#737373] font-light leading-relaxed">
                Selected past-runway outerwear, tailoring, and leather goods with automated private pricing across all boutiques.
              </p>
            </div>

            <Link
              to="/catalog?sale=true"
              className="inline-flex items-center gap-3 px-7 py-4 bg-[#0A0A0A] text-[#FFFFFF] text-[11px] uppercase tracking-[0.18em] font-medium hover:bg-[#1A1A1A] transition-colors self-start lg:self-auto"
            >
              <span>Shop Archive Sale</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.35} />
            </Link>
          </div>
        </FadeInUp>

        {discountedProducts.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-8">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#737373]">
                Curated Markdowns
              </span>
              <EditorialLink
                to="/catalog?sale=true"
                className="text-[11px] uppercase tracking-[0.18em] font-medium text-[#0A0A0A]"
              >
                VIEW ALL
              </EditorialLink>
            </div>

            <StaggerGrid className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
              {discountedProducts.map((product) => (
                <StaggerItem key={product._id}>
                  <ProductCard product={product} onQuickView={onQuickView} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        )}
      </div>
    </section>
  );
};
