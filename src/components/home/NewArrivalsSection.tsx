import React, { useState, useEffect } from 'react';
import { productsAPI } from '../../services/api';
import { ProductCard } from '../common/ProductCard';
import { SkeletonLoader } from '../common/SkeletonLoader';
import { Product } from '../../types';
import { TextReveal, EditorialLink, StaggerGrid, StaggerItem } from '../common/MotionPrimitives';

interface SectionProps {
  onQuickView?: (product: Product) => void;
}

export const NewArrivalsSection: React.FC<SectionProps> = ({ onQuickView }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    productsAPI
      .getAll({ isNewArrival: 'true', limit: 8 })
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

  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 4);

  return (
    <section className="py-20 md:py-28 bg-[#FFFFFF] border-b border-[#E6E6E4]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#737373] block mb-2">
              Season Arrival
            </span>
            <TextReveal>
              <h2 className="text-2xl md:text-3xl font-light tracking-[-0.02em] text-[#0A0A0A] uppercase">
                New Arrivals
              </h2>
            </TextReveal>
          </div>

          <EditorialLink
            to="/catalog?sort=newest"
            className="text-[11px] uppercase tracking-[0.18em] font-medium text-[#0A0A0A]"
          >
            VIEW ALL
          </EditorialLink>
        </div>

        {loading ? (
          <SkeletonLoader type="card" count={4} />
        ) : (
          <StaggerGrid className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
            {newArrivals.map((product) => (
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
