import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Heart, Star, ShoppingBag, ArrowRight } from 'lucide-react';
import { Product } from '../../types';
import {
  formatCurrency,
  calculateDiscountPercentage,
  getAvailableColors,
  getAvailableSizesForColor,
  getVariantStock,
  getCategoryName,
} from '../../utils/formatters';
import { useCart } from '../../context/CartContext';
import { useFavorites } from '../../context/FavoritesContext';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({ product, onClose }) => {
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    if (product) {
      const colors = getAvailableColors(product);
      const defaultColor = colors.find((c) => c.inStock)?.color || colors[0]?.color || '';
      setSelectedColor(defaultColor);

      const sizes = getAvailableSizesForColor(product, defaultColor);
      const defaultSize = sizes.find((s) => s.inStock)?.size || sizes[0]?.size || '';
      setSelectedSize(defaultSize);

      setQuantity(1);
      setActiveImageIndex(0);
    }
  }, [product]);

  if (!product) return null;

  const isFav = isFavorite(product._id);
  const discountPercent = calculateDiscountPercentage(product.price, product.discountPrice);
  const colors = getAvailableColors(product);
  const sizes = getAvailableSizesForColor(product, selectedColor);

  const currentColorObj = colors.find((c) => c.color === selectedColor) || colors[0];
  const currentStock = getVariantStock(product, selectedColor, selectedSize);
  const isOutOfStock = currentStock <= 0;

  const handleColorChange = (newColor: string) => {
    setSelectedColor(newColor);
    const newSizes = getAvailableSizesForColor(product, newColor);
    const currentSizeAvailable = newSizes.find((s) => s.size === selectedSize && s.inStock);
    if (!currentSizeAvailable) {
      const firstInStockSize = newSizes.find((s) => s.inStock)?.size || newSizes[0]?.size || '';
      setSelectedSize(firstInStockSize);
    }
    setQuantity(1);
  };

  const handleAddToCart = () => {
    if (isOutOfStock) return;

    addToCart({
      productId: product._id,
      name: product.name,
      slug: product.slug,
      image: product.images[activeImageIndex] || product.images[0],
      price: product.discountPrice || product.price,
      discountPrice: product.discountPrice,
      originalPrice: product.discountPrice ? product.price : undefined,
      color: selectedColor,
      colorHex: currentColorObj?.colorHex || '#111111',
      size: selectedSize,
      quantity,
      maxStock: currentStock,
      sku: `${product.sku}-${selectedColor}-${selectedSize}`,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative rounded-2xl bg-[#FAFAFA] dark:bg-[#111111] text-[#0A0A0A] dark:text-white max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-black/[0.12] dark:border-white/[0.14] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 sm:p-8">
          {/* Images */}
          <div className="flex flex-col gap-3">
            <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-[#F2F2F0] dark:bg-[#050505] border border-black/[0.08] dark:border-white/[0.12] relative">
              <img
                src={product.images[activeImageIndex] || product.images[0]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {discountPercent > 0 && (
                <span className="absolute top-3 left-3 rounded-full bg-[#050505]/70 backdrop-blur-md border border-red-400/35 text-red-200 text-[10px] font-bold px-2.5 py-0.5 tracking-wider uppercase">
                  -{discountPercent}%
                </span>
              )}
            </div>

            {product.images.length > 1 && (
              <div className="grid grid-cols-3 gap-2">
                {product.images.slice(0, 3).map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`aspect-square rounded-xl overflow-hidden border transition-all ${
                      activeImageIndex === idx
                        ? 'border-[#0A0A0A] dark:border-white'
                        : 'border-transparent opacity-60'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details & Selection */}
          <div className="flex flex-col">
            <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#6E6E6E] dark:text-[#8E8E8E] mb-1">
              {getCategoryName(product.categoryId)} • {product.brand}
            </span>

            <h2 className="text-xl sm:text-2xl font-bold uppercase tracking-[-0.02em] mb-2 leading-tight">
              {product.name}
            </h2>

            <div className="flex items-center gap-2 mb-3">
              <div className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-current" />
                <span className="font-semibold text-xs">{product.rating.toFixed(1)}</span>
              </div>
              <span className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E]">({product.reviewCount} reviews)</span>
            </div>

            <div className="flex items-baseline gap-3 mb-4 tabular-nums">
              {product.discountPrice ? (
                <>
                  <span className="text-xl font-bold text-[#991B1B] dark:text-red-400">
                    {formatCurrency(product.discountPrice)}
                  </span>
                  <span className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E] line-through">
                    {formatCurrency(product.price)}
                  </span>
                </>
              ) : (
                <span className="text-xl font-bold">{formatCurrency(product.price)}</span>
              )}
            </div>

            <p className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E] leading-relaxed mb-5 line-clamp-3 font-light">
              {product.description}
            </p>

            {/* Colors */}
            <div className="mb-4">
              <div className="flex justify-between items-center text-xs font-medium mb-2">
                <span>
                  Color: <strong>{selectedColor}</strong>
                </span>
              </div>
              <div className="flex gap-2.5">
                {colors.map((c) => (
                  <button
                    key={c.color}
                    onClick={() => handleColorChange(c.color)}
                    disabled={!c.inStock}
                    className={`w-6 h-6 rounded-full border transition-all ${
                      selectedColor === c.color
                        ? 'ring-2 ring-offset-2 ring-[#0A0A0A] dark:ring-white dark:ring-offset-[#111111] scale-105'
                        : 'border-black/20 dark:border-white/25 hover:scale-105'
                    } ${!c.inStock ? 'opacity-30 cursor-not-allowed' : ''}`}
                    style={{ backgroundColor: c.colorHex }}
                    title={`${c.color} ${!c.inStock ? '(Sold out)' : ''}`}
                  />
                ))}
              </div>
            </div>

            {/* Sizes */}
            <div className="mb-6">
              <div className="flex justify-between items-center text-xs font-medium mb-2">
                <span>Size</span>
                <span className={`text-[11px] ${isOutOfStock ? 'text-red-500 font-semibold' : 'text-[#6E6E6E] dark:text-[#8E8E8E]'}`}>
                  {isOutOfStock ? 'Out of Stock' : `Available: ${currentStock} in stock`}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {sizes.map((s) => {
                  const isSelected = selectedSize === s.size;
                  return (
                    <button
                      key={s.size}
                      disabled={!s.inStock}
                      onClick={() => {
                        setSelectedSize(s.size);
                        setQuantity(1);
                      }}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-all ${
                        isSelected
                          ? 'bg-[#0A0A0A] text-white border-[#0A0A0A] dark:bg-white dark:text-[#050505] dark:border-white'
                          : !s.inStock
                          ? 'border-black/[0.1] dark:border-white/[0.1] opacity-40 cursor-not-allowed line-through'
                          : 'border-black/[0.12] dark:border-white/[0.14] hover:border-[#0A0A0A] dark:hover:border-white'
                      }`}
                    >
                      {s.size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 mt-auto pt-4 border-t border-black/[0.1] dark:border-white/[0.12]">
              <div className="flex items-center rounded-lg border border-black/[0.12] dark:border-white/[0.14] h-10 overflow-hidden">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 hover:bg-black/5 dark:hover:bg-white/10 text-sm font-semibold h-full"
                  disabled={quantity <= 1 || isOutOfStock}
                >
                  −
                </button>
                <span className="px-2.5 text-xs font-semibold tabular-nums">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(currentStock, q + 1))}
                  className="px-3 hover:bg-black/5 dark:hover:bg-white/10 text-sm font-semibold h-full"
                  disabled={quantity >= currentStock || isOutOfStock}
                >
                  +
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className={`flex-1 h-10 rounded-lg flex items-center justify-center gap-2 text-xs font-bold tracking-wider uppercase transition-opacity ${
                  isOutOfStock
                    ? 'bg-black/10 dark:bg-white/10 text-[#6E6E6E] cursor-not-allowed'
                    : 'bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] hover:opacity-85'
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>{isOutOfStock ? 'Sold Out' : 'Add to Bag'}</span>
              </button>

              <button
                onClick={() => toggleFavorite(product)}
                className={`h-10 w-10 rounded-full flex items-center justify-center border transition-colors ${
                  isFav
                    ? 'border-red-500/40 bg-red-500/10 text-red-500'
                    : 'border-black/[0.12] dark:border-white/[0.14] hover:bg-black/5 dark:hover:bg-white/10'
                }`}
                aria-label="Wishlist"
              >
                <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
              </button>
            </div>

            <div className="mt-4 text-center">
              <Link
                to={`/product/${product.slug}`}
                onClick={onClose}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#6E6E6E] dark:text-[#8E8E8E] hover:text-[#0A0A0A] dark:hover:text-white hover:underline"
              >
                <span>Check branch stock availability &amp; full details</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
