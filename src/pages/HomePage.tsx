import React, { useState } from 'react';
import { HeroSection } from '../components/home/HeroSection';
import { CategoryGrid } from '../components/home/CategoryGrid';
import { NewArrivalsSection } from '../components/home/NewArrivalsSection';
import { BestSellersSection } from '../components/home/BestSellersSection';
import { SpecialOffersSection } from '../components/home/SpecialOffersSection';
import { AboutStoreSection } from '../components/home/AboutStoreSection';
import { QuickViewModal } from '../components/common/QuickViewModal';
import { Product } from '../types';

export const HomePage: React.FC = () => {
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  return (
    <div className="flex flex-col">
      {/* 1. Hero Section */}
      <HeroSection />

      {/* 2. Categories (Men, Women, Kids, Accessories, Shoes) */}
      <CategoryGrid />

      {/* 3. New Arrivals */}
      <NewArrivalsSection onQuickView={(p) => setQuickViewProduct(p)} />

      {/* 4. Best Sellers */}
      <BestSellersSection onQuickView={(p) => setQuickViewProduct(p)} />

      {/* 5. Special Offers */}
      <SpecialOffersSection onQuickView={(p) => setQuickViewProduct(p)} />

      {/* 6. About Store */}
      <AboutStoreSection />

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
};
