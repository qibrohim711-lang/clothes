import React, { useState } from 'react';
import { HeroSection } from '../components/home/HeroSection';
import { BrandManifestoSection } from '../components/home/BrandManifestoSection';
import { CategoryGrid } from '../components/home/CategoryGrid';
import { NewArrivalsSection } from '../components/home/NewArrivalsSection';
import { BestSellersSection } from '../components/home/BestSellersSection';
import { SpecialOffersSection } from '../components/home/SpecialOffersSection';
import { AboutStoreSection } from '../components/home/AboutStoreSection';
import { FaqSection } from '../components/home/FaqSection';
import { QuickViewModal } from '../components/common/QuickViewModal';
import { Product } from '../types';

export const HomePage: React.FC = () => {
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  return (
    <div className="flex flex-col">
      {/* 1. Full-Screen Editorial Hero */}
      <HeroSection />

      {/* 2. Scroll-Illuminated Brand Manifesto & Metrics */}
      <BrandManifestoSection />

      {/* 3. Horizontal Editorial Lookbook + Interactive Category Showcase */}
      <CategoryGrid />

      {/* 4. New Arrivals */}
      <NewArrivalsSection onQuickView={(p) => setQuickViewProduct(p)} />

      {/* 5. Best Sellers */}
      <BestSellersSection onQuickView={(p) => setQuickViewProduct(p)} />

      {/* 6. Special Offers */}
      <SpecialOffersSection onQuickView={(p) => setQuickViewProduct(p)} />

      {/* 7. About Atelier & Tashkent Salons */}
      <AboutStoreSection />

      {/* 8. Editorial FAQ Accordion */}
      <FaqSection />

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
};
