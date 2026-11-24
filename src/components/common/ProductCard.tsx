import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Star, Eye } from 'lucide-react';
import { Product } from '../../types';
import {
  formatCurrency,
  calculateDiscountPercentage,
  getCategoryName,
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

export const ProductCard: React.FC<ProductCardProps> = ({ product, onQuickView }) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const isFav = isFavorite(product._id);
  const discountPercent = calculateDiscountPercentage(product.price, product.discountPrice);
  const totalStock = getProductTotalStock(product);
  const isOutOfStock = totalStock <= 0;

  const colorOptions = getAvailableColors(product);
  const currentColor = colorOptions[selectedColorIndex] || colorOptions[0];

  const primaryImage = product.images[0];
  const secondaryImage = product.images[1] || product.images[0];
  const displayImage = isHovered ? secondaryImage : primaryImage;

  const categoryName = getCategoryName(product.categoryId);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isOutOfStock) return;

    // Pick first in-stock size for the selected color
    const sizesForColor = getAvailableSizesForColor(product, currentColor.color);
    const availableSize = sizesForColor.find((s) => s.inStock)?.size || sizesForColor[0]?.size || 'M';
    const maxStock = sizesForColor.find((s) => s.size === availableSize)?.stock || 5;

    addToCart({
      productId: product._id,
      name: product.name,
      slug: product.slug,
      image: displayImage,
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
      className="group relative flex flex-col bg-white rounded-none border border-[#E5E5E5] hover:border-[#111111] transition-all duration-300 hover:shadow-lg"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Product Image Container (aspect-[3/4]) */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F8F8F8]">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={displayImage}
            alt={product.name}
            className={`w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105 ${
              isOutOfStock ? 'opacity-60 grayscale-[30%]' : ''
            }`}
            loading="lazy"
          />
        </Link>

        {/* Top Badges (Category & Discount/Status) */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10 pointer-events-none">
          {product.discountPrice && (
            <span className="px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase bg-[#C5A46D] text-white shadow-xs">
              -{discountPercent}%
            </span>
          )}
          {product.isNewArrival && !product.discountPrice && (
            <span className="px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase bg-[#111111] text-white">
              New
            </span>
          )}
          {product.isBestSeller && (
            <span className="px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase bg-white/90 text-[#111111] border border-[#E5E5E5]">
              Best Seller
            </span>
          )}
        </div>

        {/* Availability Badge */}
        <div className="absolute bottom-2.5 left-2.5 z-10 pointer-events-none">
          <span
            className={`px-2 py-0.5 text-[9px] font-semibold tracking-wider uppercase ${
              isOutOfStock
                ? 'bg-[#111111]/80 text-white'
                : totalStock <= 3
                ? 'bg-amber-600/90 text-white'
                : 'bg-white/90 text-[#333333] border border-[#E5E5E5]'
            }`}
          >
            {isOutOfStock ? 'Out of Stock' : totalStock <= 3 ? `Only ${totalStock} left` : 'In Stock'}
          </span>
        </div>

        {/* Favorite Button */}
        <button
          onClick={handleFavoriteClick}
          aria-label={isFav ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-2.5 right-2.5 p-2 rounded-full backdrop-blur-md transition-all duration-200 z-10 ${
            isFav
              ? 'bg-white text-red-600 shadow-md scale-105'
              : 'bg-white/80 text-[#333333] hover:bg-white hover:text-red-500 shadow-xs opacity-90 group-hover:opacity-100'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 transition-transform ${isFav ? 'fill-red-600' : ''}`} />
        </button>

        {/* Quick View Button (hover overlay) */}
        {onQuickView && (
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onQuickView(product);
            }}
            aria-label="Quick view preview"
            className="absolute top-2.5 right-11 p-2 rounded-full bg-white/80 text-[#333333] hover:bg-white hover:text-[#111111] shadow-xs opacity-0 group-hover:opacity-100 transition-opacity z-10"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Product Details Section */}
      <div className="flex flex-col flex-1 p-3.5 bg-white">
        {/* Category & Rating */}
        <div className="flex items-center justify-between text-[11px] text-[#767676] mb-1">
          <span className="font-semibold tracking-wider uppercase text-[9px] text-[#C5A46D]">
            {categoryName}
          </span>
          <div className="flex items-center gap-1">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            <span className="font-medium text-[#333333]">{product.rating.toFixed(1)}</span>
            <span className="text-[#767676]">({product.reviewCount})</span>
          </div>
        </div>

        {/* Product Title */}
        <Link
          to={`/product/${product.slug}`}
          className="text-[#111111] hover:text-[#C5A46D] transition-colors"
        >
          <h3 className="font-serif font-medium text-sm leading-snug line-clamp-1">
            {product.name}
          </h3>
        </Link>

        {/* Color Swatches */}
        {colorOptions.length > 0 && (
          <div className="flex items-center gap-1 mt-2">
            {colorOptions.map((c, idx) => (
              <button
                key={c.color}
                title={`${c.color} ${!c.inStock ? '(Out of stock)' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  setSelectedColorIndex(idx);
                }}
                className={`w-3 h-3 rounded-full border transition-all ${
                  selectedColorIndex === idx
                    ? 'ring-1 ring-offset-1 ring-[#111111] scale-110'
                    : 'border-[#E5E5E5] hover:scale-105'
                } ${!c.inStock ? 'opacity-40 line-through' : ''}`}
                style={{ backgroundColor: c.colorHex }}
              />
            ))}
            <span className="text-[10px] text-[#767676] ml-1">
              {colorOptions.length} {colorOptions.length === 1 ? 'col' : 'cols'}
            </span>
          </div>
        )}

        {/* Price Row */}
        <div className="flex items-baseline gap-2 mt-2 pt-2 border-t border-[#F8F8F8]">
          {product.discountPrice ? (
            <>
              <span className="text-sm font-bold text-[#111111]">
                {formatCurrency(product.discountPrice)}
              </span>
              <span className="text-xs text-[#767676] line-through">
                {formatCurrency(product.price)}
              </span>
            </>
          ) : (
            <span className="text-sm font-bold text-[#111111]">
              {formatCurrency(product.price)}
            </span>
          )}
        </div>

        {/* Buttons Row: "View Details" + "Add to Cart" */}
        <div className="grid grid-cols-2 gap-1.5 mt-3 pt-2 border-t border-[#E5E5E5]">
          <button
            onClick={() => navigate(`/product/${product.slug}`)}
            className="py-2 px-2 text-[10px] font-semibold tracking-wider uppercase text-center border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white transition-colors"
          >
            View Details
          </button>

          <button
            onClick={handleQuickAdd}
            disabled={isOutOfStock}
            className={`py-2 px-2 text-[10px] font-semibold tracking-wider uppercase text-center transition-colors flex items-center justify-center gap-1 ${
              isOutOfStock
                ? 'bg-[#E5E5E5] text-[#767676] cursor-not-allowed'
                : 'bg-[#111111] hover:bg-[#222222] text-white'
            }`}
          >
            <ShoppingBag className="w-3 h-3" />
            <span>{isOutOfStock ? 'Sold Out' : 'Add to Bag'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
