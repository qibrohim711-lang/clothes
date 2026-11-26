import React, { useState } from 'react';
import { Heart, Trash2, ShoppingBag } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { useCart } from '../context/CartContext';
import { ProductCard } from '../components/common/ProductCard';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { EmptyState } from '../components/common/EmptyState';
import { QuickViewModal } from '../components/common/QuickViewModal';
import { StaggerGrid, StaggerItem, TextReveal } from '../components/common/MotionPrimitives';
import { Product } from '../types';
import { getAvailableColors, getAvailableSizesForColor } from '../utils/formatters';

export const FavoritesPage: React.FC = () => {
  const { favoriteProducts, totalFavoritesCount, clearFavorites } = useFavorites();
  const { addToCart } = useCart();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const handleAddAllToCart = () => {
    favoriteProducts.forEach((p) => {
      const colors = getAvailableColors(p);
      const defaultColor = colors.find((c) => c.inStock) || colors[0];
      const sizes = getAvailableSizesForColor(p, defaultColor?.color);
      const defaultSize = sizes.find((s) => s.inStock)?.size || sizes[0]?.size || 'M';

      addToCart({
        productId: p._id,
        name: p.name,
        slug: p.slug,
        image: p.images[0],
        price: p.discountPrice || p.price,
        discountPrice: p.discountPrice,
        originalPrice: p.discountPrice ? p.price : undefined,
        color: defaultColor?.color || 'Standard',
        colorHex: defaultColor?.colorHex || '#0A0A0A',
        size: defaultSize,
        quantity: 1,
        maxStock: sizes.find((s) => s.size === defaultSize)?.stock || 5,
        sku: `${p.sku}-${defaultColor?.color}-${defaultSize}`,
      });
    });
  };

  return (
    <div className="bg-[#FFFFFF] py-8 sm:py-12 min-h-screen">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <Breadcrumbs items={[{ label: 'Saved Wishlist' }]} />

        <div className="mt-6 mb-10 pb-6 border-b border-[#E6E6E4] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#737373] block mb-2">
              Personal Archive
            </span>
            <TextReveal immediate>
              <h1 className="text-3xl sm:text-4xl font-light tracking-[-0.02em] text-[#0A0A0A] uppercase">
                Saved Wishlist ({totalFavoritesCount})
              </h1>
            </TextReveal>
          </div>

          {totalFavoritesCount > 0 && (
            <div className="flex items-center gap-3">
              <button
                onClick={handleAddAllToCart}
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#0A0A0A] text-[#FFFFFF] text-[11px] uppercase tracking-[0.18em] font-medium hover:bg-[#1A1A1A] transition-colors"
              >
                <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.35} />
                <span>Move All to Bag</span>
              </button>
              <button
                onClick={clearFavorites}
                className="inline-flex items-center gap-1.5 px-4 py-3 border border-[#E6E6E4] text-[#737373] hover:text-[#991B1B] hover:border-[#991B1B] text-[11px] uppercase tracking-[0.18em] transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.35} />
                <span>Clear</span>
              </button>
            </div>
          )}
        </div>

        {totalFavoritesCount === 0 ? (
          <div className="border border-[#E6E6E4]">
            <EmptyState
              icon={Heart}
              title="Wishlist Empty"
              description="Save pieces while browsing our seasonal editions to curate your personal archive."
              actionText="Explore Collection"
              actionHref="/catalog?gender=Women"
            />
          </div>
        ) : (
          <StaggerGrid className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
            {favoriteProducts.map((product) => (
              <StaggerItem key={product._id}>
                <ProductCard
                  product={product}
                  onQuickView={(p) => setQuickViewProduct(p)}
                />
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}

        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      </div>
    </div>
  );
};
