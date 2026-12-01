import React, { useState, useEffect } from 'react';
import { productsAPI } from '../../services/api';
import { ProductCard } from '../common/ProductCard';
import { SkeletonLoader } from '../common/SkeletonLoader';
import { Product } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { MaskedReveal, EditorialLink, StaggerGrid, StaggerItem } from '../common/EkonMotion';

interface SectionProps {
  onQuickView?: (product: Product) => void;
}

export const BestSellersSection: React.FC<SectionProps> = ({ onQuickView }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

  useEffect(() => {
    let isMounted = true;
    productsAPI
      .getAll({ isBestSeller: 'true', limit: 8 })
      .then((res) => {
        if (isMounted && res.products) setProducts(res.products);
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);

  return (
    <section className="py-20 md:py-28 bg-[#FAFAFA] dark:bg-[#050505] text-[#0A0A0A] dark:text-[#FFFFFF] border-b border-black/[0.12] dark:border-white/[0.14] transition-colors duration-300">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <span className="text-[11px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E] block mb-2">
              {t.sections.permanentIcons}
            </span>
            <MaskedReveal>
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold tracking-[-0.03em] uppercase">
                {t.sections.bestSellers}
              </h2>
            </MaskedReveal>
          </div>

          <EditorialLink
            to="/catalog?sort=best-selling"
            className="text-[11px] uppercase tracking-[0.18em] font-semibold"
          >
            {t.sections.viewAll}
          </EditorialLink>
        </div>

        {loading ? (
          <SkeletonLoader type="card" count={4} />
        ) : (
          <StaggerGrid className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
            {bestSellers.map((product) => (
              <StaggerItem key={product._id}>
                <ProductCard product={product} onQuickView={onQuickView} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </div>
    </section>
  );
};
