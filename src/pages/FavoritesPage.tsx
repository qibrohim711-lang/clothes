import React, { useState } from 'react';
import { Heart, Trash2, ShoppingBag } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { useCart } from '../context/CartContext';
import { ProductCard } from '../components/common/ProductCard';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { EmptyState } from '../components/common/EmptyState';
import { QuickViewModal } from '../components/common/QuickViewModal';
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
        colorHex: defaultColor?.colorHex || '#111111',
        size: defaultSize,
        quantity: 1,
        maxStock: sizes.find((s) => s.size === defaultSize)?.stock || 5,
        sku: `${p.sku}-${defaultColor?.color}-${defaultSize}`,
      });
    });
  };

  return (
    <div className="bg-[#F8F8F8] py-6 sm:py-10 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: 'Saved Wishlist' }]} />

        <div className="mt-4 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block mb-1">
              Personal Archive
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#111111] tracking-tight">
              Saved Wishlist ({totalFavoritesCount})
            </h1>
            <p className="text-xs text-[#767676] mt-1 font-light">
              Your curated wishlist of seasonal coats, tailored blazers, and cashmere pieces.
            </p>
          </div>

          {totalFavoritesCount > 0 && (
            <div className="flex items-center gap-3">
              <button
                onClick={handleAddAllToCart}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#111111] text-white text-xs font-semibold tracking-wider uppercase hover:bg-[#222222] transition-colors shadow-xs"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Move All to Bag</span>
              </button>
              <button
                onClick={clearFavorites}
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#E5E5E5] text-[#767676] hover:text-red-600 text-xs font-medium hover:border-red-200 transition-colors bg-white"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>
          )}
        </div>

        {totalFavoritesCount === 0 ? (
          <div className="bg-white p-12 border border-[#E5E5E5] shadow-xs">
            <EmptyState
              icon={Heart}
              title="Your wishlist is empty"
              description="Save pieces while browsing our runway collections to curate your personalized seasonal wardrobe."
              actionText="Explore Atelier Catalog"
              actionHref="/catalog"
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {favoriteProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onQuickView={(p) => setQuickViewProduct(p)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
};
