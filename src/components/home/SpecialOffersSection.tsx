import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { productsAPI } from '../../services/api';
import { ProductCard } from '../common/ProductCard';
import { Product } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { MaskedReveal, EditorialLink, StaggerGrid, StaggerItem, FadeInUp } from '../common/EkonMotion';

interface SectionProps {
  onQuickView?: (product: Product) => void;
}

export const SpecialOffersSection: React.FC<SectionProps> = ({ onQuickView }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const { t } = useLanguage();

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
    <section className="py-20 md:py-28 bg-[#F2F2F0] dark:bg-[#111111]/60 text-[#0A0A0A] dark:text-[#FFFFFF] border-b border-black/[0.12] dark:border-white/[0.14] transition-colors duration-300">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-16">
        {/* Campaign Banner */}
        <FadeInUp>
          <div className="rounded-2xl bg-[#FAFAFA] dark:bg-[#111111] border border-black/[0.12] dark:border-white/[0.14] p-8 sm:p-14 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-xl space-y-3">
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#991B1B] dark:text-red-400 font-semibold block">
                {t.sections.archiveSale}
              </span>
              <MaskedReveal>
                <h2 className="text-3xl sm:text-4xl font-bold uppercase tracking-[-0.03em]">
                  {t.sections.seasonalEditions}
                </h2>
              </MaskedReveal>
              <p className="text-xs sm:text-sm text-[#6E6E6E] dark:text-[#8E8E8E] font-light leading-relaxed">
                {t.sections.archiveDesc}
              </p>
            </div>

            <Link
              to="/catalog?sale=true"
              className="inline-flex items-center gap-3 px-7 py-4 rounded-lg bg-[#0A0A0A] text-[#FFFFFF] dark:bg-[#FFFFFF] dark:text-[#050505] text-[11px] uppercase tracking-[0.18em] font-bold hover:opacity-85 transition-opacity self-start lg:self-auto"
            >
              <span>{t.sections.shopArchiveSale}</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
            </Link>
          </div>
        </FadeInUp>

        {discountedProducts.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-8">
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E]">
                {t.sections.curatedMarkdowns}
              </span>
              <EditorialLink
                to="/catalog?sale=true"
                className="text-[11px] uppercase tracking-[0.18em] font-semibold"
              >
                {t.sections.viewAll}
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
