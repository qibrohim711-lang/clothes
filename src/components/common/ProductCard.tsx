import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { Product } from '../../types';
import {
  formatCurrency,
  getProductTotalStock,
  getAvailableColors,
  getAvailableSizesForColor,
} from '../../utils/formatters';
import { useFavorites } from '../../context/FavoritesContext';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { addToCart } = useCart();
  const { t } = useLanguage();

  const [selectedColorIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const isFav = isFavorite(product._id);
  const totalStock = getProductTotalStock(product);
  const isOutOfStock = totalStock <= 0;

  const colorOptions = getAvailableColors(product);
  const currentColor = colorOptions[selectedColorIndex] || colorOptions[0];

  const primaryImage = product.images[0];
  const secondaryImage = product.images[1] || product.images[0];
  const hasSecondary = Boolean(product.images[1] && product.images[1] !== product.images[0]);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isOutOfStock || !currentColor) return;

    const sizesForColor = getAvailableSizesForColor(product, currentColor.color);
    const availableSize = sizesForColor.find((s) => s.inStock)?.size || sizesForColor[0]?.size || 'M';
    const maxStock = sizesForColor.find((s) => s.size === availableSize)?.stock || 5;

    addToCart({
      productId: product._id,
      name: product.name,
      slug: product.slug,
      image: primaryImage,
      price: product.discountPrice || product.price,
      discountPrice: product.discountPrice,
      originalPrice: product.discountPrice ? product.price : undefined,
      color: currentColor.color,
      colorHex: currentColor.colorHex,
      size: availableSize,
      quantity: 1,
      maxStock: Math.max(1, maxStock),
      sku: `${product.sku}-${currentColor.color}-${availableSize}`,
    });
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(product);
  };

  return (
    <div
      className="group relative flex flex-col bg-transparent"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Product Image Card Surface (rounded-2xl, #F2F2F0 light / #111111 dark) */}
      <div className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden bg-[#F2F2F0] dark:bg-[#111111] border border-black/[0.06] dark:border-white/[0.1]">
        <Link to={`/product/${product.slug}`} className="block w-full h-full relative">
          <img
            src={primaryImage}
            alt={product.name}
            className={`w-full h-full object-cover object-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isHovered ? 'scale-[1.05]' : 'scale-100'
            } ${hasSecondary && isHovered ? 'opacity-0' : 'opacity-100'} ${
              isOutOfStock ? 'opacity-60 grayscale-[35%]' : ''
            }`}
            loading="lazy"
          />

          {hasSecondary && (
            <img
              src={secondaryImage}
              alt={`${product.name} alternate view`}
              className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isHovered ? 'opacity-100 scale-[1.05]' : 'opacity-0 scale-100'
              } ${isOutOfStock ? 'grayscale-[35%]' : ''}`}
              loading="lazy"
            />
          )}
        </Link>

        {/* Translucent Liquid Glass Tag (NEW or SALE) */}
        <div className="absolute top-3 left-3 z-10 pointer-events-none flex items-center gap-2">
          {product.discountPrice && product.discountPrice < product.price ? (
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-red-200 dark:text-red-300 bg-[#050505]/70 backdrop-blur-md border border-red-400/35 px-2.5 py-1 rounded-full">
              {t.product.saleTag}
            </span>
          ) : product.isNewArrival ? (
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white bg-[#050505]/60 backdrop-blur-md border border-white/25 px-2.5 py-1 rounded-full">
              {t.product.newTag}
            </span>
          ) : null}
        </div>

        {/* Mobile Floating Heart Button */}
        <button
          onClick={handleFavoriteClick}
          aria-label={isFav ? 'Remove from wishlist' : 'Add to wishlist'}
          className="md:hidden absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center bg-black/50 backdrop-blur-md border border-white/25 text-white z-10"
        >
          <Heart
            className={`w-3.5 h-3.5 ${isFav ? 'fill-white text-white' : 'text-white'}`}
            strokeWidth={1.45}
          />
        </button>

        {/* Slide-Up Liquid Glass Action Bar (Desktop Hover) */}
        <div
          className={`hidden md:flex absolute inset-x-2.5 bottom-2.5 rounded-xl bg-white/85 dark:bg-[#0A0A0A]/80 backdrop-blur-xl border border-black/[0.1] dark:border-white/[0.18] items-center justify-between overflow-hidden shadow-lg transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] z-10 ${
            isHovered ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0 pointer-events-none'
          }`}
        >
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleQuickAdd}
            className="flex-1 py-2.5 px-3.5 text-left text-[10px] font-semibold uppercase tracking-[0.16em] text-[#0A0A0A] dark:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isOutOfStock ? t.product.outOfStock : t.product.quickAdd}
          </button>

          <button
            type="button"
            onClick={handleFavoriteClick}
            aria-label={isFav ? 'Remove from wishlist' : 'Save to wishlist'}
            className="py-2.5 px-3.5 border-l border-black/[0.1] dark:border-white/[0.14] text-[#0A0A0A] dark:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          >
            <Heart
              className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`}
              strokeWidth={1.45}
            />
          </button>
        </div>
      </div>

      {/* Minimalist Typography Below Image */}
      <div className="pt-3.5 px-0.5 space-y-1">
        <span className="text-[10px] uppercase tracking-[0.16em] text-[#6E6E6E] dark:text-[#8E8E8E] block truncate">
          {product.brand}
        </span>

        <Link to={`/product/${product.slug}`} className="block group-hover:opacity-75 transition-opacity">
          <h3 className="text-[13px] font-medium text-[#0A0A0A] dark:text-white leading-snug line-clamp-1">
            {product.name}
          </h3>
        </Link>

        <div className="flex items-baseline gap-2.5 text-[13px] font-semibold tabular-nums pt-0.5">
          {product.discountPrice && product.discountPrice < product.price ? (
            <>
              <span className="text-[#991B1B] dark:text-red-400">
                {formatCurrency(product.discountPrice)}
              </span>
              <span className="text-[#6E6E6E] dark:text-[#8E8E8E] font-normal line-through text-xs">
                {formatCurrency(product.price)}
              </span>
            </>
          ) : (
            <span className="text-[#0A0A0A] dark:text-white">{formatCurrency(product.price)}</span>
          )}
        </div>
      </div>
    </div>
  );
};
