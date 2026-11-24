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
    // If current selected size is not in stock in the new color, switch to an available size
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111111]/70 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative bg-white max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-[#E5E5E5] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 text-[#767676] hover:text-[#111111] transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 sm:p-8">
          {/* Images */}
          <div className="flex flex-col gap-3">
            <div className="aspect-[3/4] overflow-hidden bg-[#F8F8F8] border border-[#E5E5E5] relative">
              <img
                src={product.images[activeImageIndex] || product.images[0]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {discountPercent > 0 && (
                <span className="absolute top-3 left-3 bg-[#C5A46D] text-white text-[10px] font-bold px-2 py-0.5 tracking-wider uppercase">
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
                    className={`aspect-square overflow-hidden border transition-all ${
                      activeImageIndex === idx ? 'border-[#111111]' : 'border-transparent opacity-60'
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
            <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] mb-1">
              {getCategoryName(product.categoryId)} • {product.brand}
            </span>

            <h2 className="font-serif text-xl sm:text-2xl text-[#111111] font-semibold mb-2 leading-tight">
              {product.name}
            </h2>

            <div className="flex items-center gap-2 mb-3">
              <div className="flex items-center gap-1 text-amber-500">
                <Star className="w-3.5 h-3.5 fill-amber-400" />
                <span className="font-semibold text-xs text-[#111111]">{product.rating.toFixed(1)}</span>
              </div>
              <span className="text-xs text-[#767676]">({product.reviewCount} reviews)</span>
            </div>

            <div className="flex items-baseline gap-3 mb-4">
              {product.discountPrice ? (
                <>
                  <span className="text-xl font-bold text-[#111111]">
                    {formatCurrency(product.discountPrice)}
                  </span>
                  <span className="text-xs text-[#767676] line-through">
                    {formatCurrency(product.price)}
                  </span>
                </>
              ) : (
                <span className="text-xl font-bold text-[#111111]">
                  {formatCurrency(product.price)}
                </span>
              )}
            </div>

            <p className="text-xs text-[#333333] leading-relaxed mb-5 line-clamp-3 font-light">
              {product.description}
            </p>

            {/* Colors */}
            <div className="mb-4">
              <div className="flex justify-between items-center text-xs font-medium text-[#111111] mb-2">
                <span>Color: <strong>{selectedColor}</strong></span>
              </div>
              <div className="flex gap-2">
                {colors.map((c) => (
                  <button
                    key={c.color}
                    onClick={() => handleColorChange(c.color)}
                    disabled={!c.inStock}
                    className={`w-6 h-6 rounded-full border transition-all ${
                      selectedColor === c.color
                        ? 'ring-2 ring-offset-2 ring-[#111111] scale-105'
                        : 'border-[#E5E5E5] hover:scale-105'
                    } ${!c.inStock ? 'opacity-30 cursor-not-allowed line-through' : ''}`}
                    style={{ backgroundColor: c.colorHex }}
                    title={`${c.color} ${!c.inStock ? '(Sold out)' : ''}`}
                  />
                ))}
              </div>
            </div>

            {/* Sizes (Unavailable sizes visually crossed out and disabled) */}
            <div className="mb-6">
              <div className="flex justify-between items-center text-xs font-medium text-[#111111] mb-2">
                <span>Size</span>
                <span className={`text-[11px] ${isOutOfStock ? 'text-red-600 font-semibold' : 'text-[#767676]'}`}>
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
                      className={`px-3 py-1.5 text-xs font-medium border transition-all ${
                        isSelected
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : !s.inStock
                          ? 'border-[#E5E5E5] text-[#767676] line-through opacity-40 cursor-not-allowed bg-[#F8F8F8]'
                          : 'border-[#E5E5E5] text-[#111111] hover:border-[#111111]'
                      }`}
                    >
                      {s.size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 mt-auto pt-4 border-t border-[#E5E5E5]">
              {/* Quantity */}
              <div className="flex items-center border border-[#E5E5E5] h-10">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 text-[#333333] hover:bg-[#F8F8F8] text-sm font-semibold"
                  disabled={quantity <= 1 || isOutOfStock}
                >
                  -
                </button>
                <span className="px-2 text-xs font-semibold text-[#111111]">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(currentStock, q + 1))}
                  className="px-3 text-[#333333] hover:bg-[#F8F8F8] text-sm font-semibold"
                  disabled={quantity >= currentStock || isOutOfStock}
                >
                  +
                </button>
              </div>

              {/* Add to Bag */}
              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className={`flex-1 h-10 flex items-center justify-center gap-2 text-xs font-semibold tracking-wider uppercase transition-colors ${
                  isOutOfStock
                    ? 'bg-[#E5E5E5] text-[#767676] cursor-not-allowed'
                    : 'bg-[#111111] hover:bg-[#222222] text-white shadow-xs'
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>{isOutOfStock ? 'Sold Out' : 'Add to Bag'}</span>
              </button>

              {/* Favorite */}
              <button
                onClick={() => toggleFavorite(product)}
                className={`h-10 w-10 flex items-center justify-center border transition-colors ${
                  isFav
                    ? 'border-red-200 bg-red-50 text-red-600'
                    : 'border-[#E5E5E5] text-[#333333] hover:bg-[#F8F8F8]'
                }`}
                aria-label="Wishlist"
              >
                <Heart className={`w-4 h-4 ${isFav ? 'fill-red-600' : ''}`} />
              </button>
            </div>

            {/* Full Product Link */}
            <div className="mt-4 text-center">
              <Link
                to={`/product/${product.slug}`}
                onClick={onClose}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#767676] hover:text-[#111111] hover:underline"
              >
                <span>Check branch stock availability & full details</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
