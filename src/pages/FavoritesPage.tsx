import React, { useState } from 'react';
import { Heart, Trash2, ShoppingBag } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { useCart } from '../context/CartContext';
import { ProductCard } from '../components/common/ProductCard';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { EmptyState } from '../components/common/EmptyState';
import { QuickViewModal } from '../components/common/QuickViewModal';
import { StaggerGrid, StaggerItem, MaskedReveal } from '../components/common/EkonMotion';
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
    <div className="bg-[#FAFAFA] dark:bg-[#050505] text-[#0A0A0A] dark:text-white py-8 sm:py-12 min-h-screen transition-colors duration-300">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <Breadcrumbs items={[{ label: 'Saved Wishlist' }]} />

        <div className="mt-6 mb-10 pb-6 border-b border-black/[0.12] dark:border-white/[0.14] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-[11px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E] block mb-2">
              Personal Archive
            </span>
            <MaskedReveal immediate>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] uppercase">
                Saved Wishlist ({totalFavoritesCount})
              </h1>
            </MaskedReveal>
          </div>

          {totalFavoritesCount > 0 && (
            <div className="flex items-center gap-3">
              <button
                onClick={handleAddAllToCart}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0A0A0A] text-[#FFFFFF] dark:bg-white dark:text-[#050505] text-[11px] uppercase tracking-[0.16em] font-bold hover:opacity-85 transition-opacity"
              >
                <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Move All to Bag</span>
              </button>
              <button
                onClick={clearFavorites}
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-lg border border-black/[0.15] dark:border-white/[0.18] text-[#6E6E6E] dark:text-[#8E8E8E] hover:text-red-500 hover:border-red-500 text-[11px] uppercase tracking-[0.16em] transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Clear</span>
              </button>
            </div>
          )}
        </div>

        {totalFavoritesCount === 0 ? (
          <div className="rounded-2xl border border-black/[0.12] dark:border-white/[0.14] bg-[#F2F2F0]/40 dark:bg-[#111111]/40">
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
