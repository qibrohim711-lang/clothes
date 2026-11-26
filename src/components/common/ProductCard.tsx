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

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { addToCart } = useCart();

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
      className="group relative flex flex-col bg-transparent rounded-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Product Image Container (aspect-[3/4], #F4F4F2 surface) */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F4F4F2]">
        <Link to={`/product/${product.slug}`} className="block w-full h-full relative">
          <img
            src={primaryImage}
            alt={product.name}
            className={`w-full h-full object-cover object-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isHovered ? 'scale-[1.04]' : 'scale-100'
            } ${hasSecondary && isHovered ? 'opacity-0' : 'opacity-100'} ${
              isOutOfStock ? 'opacity-60 grayscale-[30%]' : ''
            }`}
            loading="lazy"
          />

          {hasSecondary && (
            <img
              src={secondaryImage}
              alt={`${product.name} alternate view`}
              className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isHovered ? 'opacity-100 scale-[1.04]' : 'opacity-0 scale-100'
              } ${isOutOfStock ? 'grayscale-[30%]' : ''}`}
              loading="lazy"
            />
          )}
        </Link>

        {/* Minimalist 10px Uppercase Top Tag (NEW or SALE) */}
        <div className="absolute top-3 left-3 z-10 pointer-events-none flex items-center gap-2">
          {product.discountPrice && product.discountPrice < product.price ? (
            <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#991B1B] bg-[#FFFFFF]/90 px-2 py-0.5">
              SALE
            </span>
          ) : product.isNewArrival ? (
            <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#0A0A0A] bg-[#FFFFFF]/90 px-2 py-0.5">
              NEW
            </span>
          ) : null}
        </div>

        {/* Always-accessible minimal Heart on mobile; hidden/replicated in Slide-up Bar on desktop hover */}
        <button
          onClick={handleFavoriteClick}
          aria-label={isFav ? 'Remove from wishlist' : 'Add to wishlist'}
          className="md:hidden absolute top-3 right-3 p-1.5 bg-[#FFFFFF]/85 text-[#0A0A0A] z-10"
        >
          <Heart
            className={`w-3.5 h-3.5 ${isFav ? 'fill-[#0A0A0A]' : ''}`}
            strokeWidth={1.35}
          />
        </button>

        {/* Slide-Up Quick Action Bar (Desktop Hover) */}
        <div
          className={`hidden md:flex absolute inset-x-0 bottom-0 bg-[#FFFFFF]/95 backdrop-blur-sm border-t border-[#E6E6E4] items-center justify-between transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] z-10 ${
            isHovered ? 'translate-y-0' : 'translate-y-full'
          }`}
        >
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleQuickAdd}
            className="flex-1 py-3 px-4 text-left text-[10px] font-medium uppercase tracking-[0.18em] text-[#0A0A0A] hover:bg-[#F4F4F2] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isOutOfStock ? 'OUT OF STOCK' : 'QUICK ADD +'}
          </button>

          <button
            type="button"
            onClick={handleFavoriteClick}
            aria-label={isFav ? 'Remove from wishlist' : 'Save to wishlist'}
            className="py-3 px-4 border-l border-[#E6E6E4] text-[#0A0A0A] hover:bg-[#F4F4F2] transition-colors"
          >
            <Heart
              className={`w-3.5 h-3.5 ${isFav ? 'fill-[#0A0A0A]' : ''}`}
              strokeWidth={1.35}
            />
          </button>
        </div>
      </div>

      {/* Minimalist Typography Below Image */}
      <div className="pt-3.5 space-y-1">
        <span className="text-[10px] uppercase tracking-[0.16em] text-[#737373] block truncate">
          {product.brand}
        </span>

        <Link to={`/product/${product.slug}`} className="block group-hover:opacity-70 transition-opacity">
          <h3 className="text-[13px] font-normal text-[#141414] leading-snug line-clamp-1">
            {product.name}
          </h3>
        </Link>

        <div className="flex items-baseline gap-2.5 text-[13px] font-medium tabular-nums pt-0.5">
          {product.discountPrice && product.discountPrice < product.price ? (
            <>
              <span className="text-[#991B1B]">{formatCurrency(product.discountPrice)}</span>
              <span className="text-[#737373] font-normal line-through text-xs">
                {formatCurrency(product.price)}
              </span>
            </>
          ) : (
            <span className="text-[#0A0A0A]">{formatCurrency(product.price)}</span>
          )}
        </div>
      </div>
    </div>
  );
};
