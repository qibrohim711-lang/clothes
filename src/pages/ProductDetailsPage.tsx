import React, { useState, useMemo, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  Star,
  Shield,
  Truck,
  RotateCcw,
  Ruler,
  X,
  MessageSquarePlus,
  ArrowRight,
  Store,
} from 'lucide-react';
import { productsAPI, branchesAPI, reviewsAPI } from '../services/api';
import { Review, UserReviewSubmission, Product, Branch } from '../types';
import {
  formatCurrency,
  calculateDiscountPercentage,
  calculateSavings,
  formatDate,
  getCategoryName,
  getCategoryIdString,
  getAvailableColors,
  getAvailableSizesForColor,
  getVariantStock,
} from '../utils/formatters';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { ErrorState } from '../components/common/ErrorState';
import { ProductCard } from '../components/common/ProductCard';

type InfoTab = 'details' | 'availability' | 'reviews';

export const ProductDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { showToast } = useToast();
  const { user, isAuthenticated } = useAuth();

  const [product, setProduct] = useState<Product | null>(null);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    Promise.all([
      slug ? productsAPI.getBySlug(slug) : Promise.resolve({ product: null, similarProducts: [] }),
      branchesAPI.getAll(),
    ])
      .then(([prodRes, branchList]) => {
        if (!isMounted) return;
        setProduct(prodRes.product || null);
        setSimilarProducts(prodRes.similarProducts || []);
        setBranches(branchList || []);
      })
      .catch(() => {
        if (isMounted) setProduct(null);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  // Gallery state
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Variant selections
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState(1);

  // Branch stock selector
  const [selectedBranchId, setSelectedBranchId] = useState<string>(() => branches[0]?._id || 'br_001');

  // Active info tab
  const [activeTab, setActiveTab] = useState<InfoTab>('details');

  // Modals
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  // Reviews state
  const [reviewsList, setReviewsList] = useState<Review[]>([]);

  // New review form
  const [newReview, setNewReview] = useState<UserReviewSubmission>({
    author: '',
    rating: 5,
    title: '',
    comment: '',
    fitFeedback: 'True to Size',
  });

  // Available colors & sizes calculations
  const colorOptions = useMemo(() => {
    return product ? getAvailableColors(product) : [];
  }, [product]);

  const sizeOptions = useMemo(() => {
    return product ? getAvailableSizesForColor(product, selectedColor) : [];
  }, [product, selectedColor]);

  // Initialize variant defaults when product loads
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
      setReviewsList(product.reviews || []);
      if (branches.length > 0) {
        setSelectedBranchId(branches[0]._id);
      }
    }
  }, [product, branches]);

  if (isLoading) {
    return (
      <div className="py-24 flex justify-center items-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-[#111111] border-t-[#C5A46D] rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="py-20 max-w-7xl mx-auto px-4">
        <ErrorState
          title="Product Not Found"
          message="The fashion piece you are looking for may have been archived or is no longer available in this season's catalog."
        />
      </div>
    );
  }

  const isFav = isFavorite(product._id);
  const discountPercent = calculateDiscountPercentage(product.price, product.discountPrice);
  const savings = calculateSavings(product.price, product.discountPrice);
  const categoryName = getCategoryName(product.categoryId);
  const categoryIdStr = getCategoryIdString(product.categoryId);

  const currentColorObj = colorOptions.find((c) => c.color === selectedColor) || colorOptions[0];

  // Stock calculations
  const availableStockForSelection = getVariantStock(product, selectedColor, selectedSize);
  const isVariantOutOfStock = availableStockForSelection <= 0;

  // Selected branch stock
  const selectedBranchObj = branches.find((b) => b._id === selectedBranchId) || branches[0];
  const stockAtSelectedBranch = getVariantStock(product, selectedColor, selectedSize, selectedBranchId);

  const displayedSimilarProducts: Product[] = similarProducts.slice(0, 4);

  const handleColorSelect = (color: string) => {
    setSelectedColor(color);
    const newSizes = getAvailableSizesForColor(product, color);
    const currentlySelectedStillInStock = newSizes.find((s) => s.size === selectedSize && s.inStock);

    if (!currentlySelectedStillInStock) {
      const firstInStock = newSizes.find((s) => s.inStock)?.size || newSizes[0]?.size || '';
      setSelectedSize(firstInStock);
    }
    setQuantity(1);
  };

  const handleAddToCart = () => {
    if (!selectedColor || !selectedSize) {
      showToast({
        type: 'error',
        title: 'Please Select Color & Size',
        message: 'Kindly choose your preferred color and size before adding to bag.',
      });
      return;
    }

    if (isVariantOutOfStock) {
      showToast({
        type: 'error',
        title: 'Out of Stock',
        message: `The ${product.name} in ${selectedColor} (${selectedSize}) is currently unavailable.`,
      });
      return;
    }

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
      maxStock: availableStockForSelection,
      sku: `${product.sku}-${selectedColor}-${selectedSize}`,
    });
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReview.author.trim() || !newReview.comment.trim() || !newReview.title.trim()) {
      showToast({
        type: 'error',
        title: 'Incomplete Review',
        message: 'Please complete all fields.',
      });
      return;
    }

    if (!isAuthenticated) {
      showToast({
        type: 'info',
        title: 'Authentication Required',
        message: 'Please sign in to publish a verified client review.',
      });
      return;
    }

    try {
      if (product?._id) {
        const res = await reviewsAPI.create(product._id, newReview.rating, newReview.comment.trim());
        if (res.productRating) {
          setProduct((prev) =>
            prev ? { ...prev, rating: res.productRating, reviewCount: res.productReviewCount } : prev
          );
        }
      }

      const createdReview: Review = {
        _id: `rev_usr_${Date.now()}`,
        author: user ? `${user.firstName} ${user.lastName}`.trim() : newReview.author.trim(),
        rating: newReview.rating,
        date: new Date().toISOString().split('T')[0],
        title: newReview.title.trim(),
        comment: newReview.comment.trim(),
        verifiedPurchase: true,
        fitFeedback: newReview.fitFeedback,
      };

      setReviewsList((prev) => [createdReview, ...prev]);
      setIsReviewModalOpen(false);
      setNewReview({
        author: '',
        rating: 5,
        title: '',
        comment: '',
        fitFeedback: 'True to Size',
      });

      showToast({
        type: 'success',
        title: 'Review Published',
        message: 'Thank you for contributing your client review.',
      });
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Submission Error',
        message: err?.response?.data?.message || 'Could not publish review. Please try again.',
      });
    }
  };

  return (
    <div className="bg-[#F8F8F8] py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation */}
        <Breadcrumbs
          items={[
            { label: 'Catalog', href: '/catalog' },
            { label: categoryName, href: `/catalog?category=${categoryIdStr}` },
            { label: product.name },
          ]}
        />

        {/* Top Product Hero (Gallery + Purchase Panel) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 mt-6">
          {/* Left: Gallery & Thumbnails (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Main Stage Image (aspect-[3/4]) */}
            <div className="relative aspect-[3/4] w-full bg-white border border-[#E5E5E5] overflow-hidden shadow-xs">
              <img
                src={product.images[activeImageIndex] || product.images[0]}
                alt={product.name}
                className="w-full h-full object-cover object-center transition-all duration-300"
              />

              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-1.5 z-10">
                {product.discountPrice && (
                  <span className="px-3 py-1 text-xs font-bold tracking-wider uppercase bg-[#C5A46D] text-white shadow-xs">
                    Sale -{discountPercent}%
                  </span>
                )}
                {product.isNewArrival && !product.discountPrice && (
                  <span className="px-3 py-1 text-xs font-bold tracking-wider uppercase bg-[#111111] text-white">
                    New Arrival
                  </span>
                )}
                {product.isBestSeller && (
                  <span className="px-3 py-1 text-xs font-bold tracking-wider uppercase bg-white/95 text-[#111111] border border-[#E5E5E5]">
                    Best Seller
                  </span>
                )}
              </div>

              {/* Wishlist Button */}
              <button
                onClick={() => toggleFavorite(product)}
                aria-label={isFav ? 'Remove from wishlist' : 'Add to wishlist'}
                className={`absolute top-4 right-4 p-3 rounded-full backdrop-blur-md transition-all shadow-md ${
                  isFav
                    ? 'bg-white text-red-600'
                    : 'bg-white/80 text-[#333333] hover:bg-white hover:text-red-500'
                }`}
              >
                <Heart className={`w-5 h-5 ${isFav ? 'fill-red-600' : ''}`} />
              </button>
            </div>

            {/* Clickable Thumbnail Gallery */}
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                {product.images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveImageIndex(index)}
                    className={`aspect-square overflow-hidden bg-white border-2 transition-all ${
                      activeImageIndex === index
                        ? 'border-[#111111]'
                        : 'border-[#E5E5E5] opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover object-center" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Information & Action Panel (5 Cols) */}
          <div className="lg:col-span-5 flex flex-col bg-white p-6 sm:p-8 border border-[#E5E5E5] shadow-xs">
            <div className="border-b border-[#E5E5E5] pb-6 mb-6">
              {/* Brand & SKU */}
              <div className="flex items-center justify-between text-xs font-bold tracking-widest uppercase text-[#C5A46D] mb-1">
                <span>{product.brand}</span>
                <span className="text-[#767676] font-normal">SKU: {product.sku}</span>
              </div>

              {/* Product Name */}
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#111111] leading-tight mb-3">
                {product.name}
              </h1>

              {/* Rating Snippet */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setActiveTab('reviews')}
                  className="flex items-center gap-1.5 text-xs text-[#333333] hover:text-[#C5A46D] transition-colors"
                >
                  <div className="flex items-center text-amber-500">
                    <Star className="w-4 h-4 fill-amber-400" />
                  </div>
                  <span className="font-bold">{product.rating.toFixed(1)}</span>
                  <span className="text-[#767676]">({reviewsList.length} client reviews)</span>
                </button>
                <span className="text-stone-300">•</span>
                <span className="text-xs text-stone-500 uppercase tracking-wider font-semibold">
                  {categoryName}
                </span>
              </div>

              {/* Pricing (Base Price & Discount Price with percentage off badge) */}
              <div className="mt-5 flex items-baseline gap-3">
                {product.discountPrice ? (
                  <>
                    <span className="font-serif text-3xl font-bold text-[#111111]">
                      {formatCurrency(product.discountPrice)}
                    </span>
                    <span className="text-lg text-[#767676] line-through">
                      {formatCurrency(product.price)}
                    </span>
                    <span className="text-xs font-bold text-[#C5A46D] bg-[#F8F4EE] px-2.5 py-1 uppercase tracking-wider border border-[#C5A46D]">
                      Save {formatCurrency(savings)} (-{discountPercent}%)
                    </span>
                  </>
                ) : (
                  <span className="font-serif text-3xl font-bold text-[#111111]">
                    {formatCurrency(product.price)}
                  </span>
                )}
              </div>

              {/* Description */}
              <p className="mt-4 text-xs sm:text-sm text-[#333333] leading-relaxed font-light">
                {product.description}
              </p>
            </div>

            {/* Interactive Selectors */}
            <div className="space-y-6">
              {/* Color Selector (Unavailable colors disabled/crossed out) */}
              <div>
                <div className="flex justify-between items-center text-xs font-semibold text-[#111111] mb-2.5">
                  <span>
                    Color: <strong className="text-[#111111]">{selectedColor}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  {colorOptions.map((c) => {
                    const isSelected = selectedColor === c.color;
                    const isOutOfStockColor = !c.inStock;
                    return (
                      <button
                        key={c.color}
                        disabled={isOutOfStockColor}
                        onClick={() => handleColorSelect(c.color)}
                        className={`w-7 h-7 rounded-full border-2 transition-all flex items-center justify-center relative ${
                          isSelected
                            ? 'ring-2 ring-offset-2 ring-[#111111] scale-105'
                            : 'border-[#E5E5E5] hover:scale-105'
                        } ${isOutOfStockColor ? 'opacity-30 cursor-not-allowed' : ''}`}
                        style={{ backgroundColor: c.colorHex }}
                        title={`${c.color} ${isOutOfStockColor ? '(Sold out)' : ''}`}
                      >
                        {isOutOfStockColor && (
                          <span className="absolute w-full h-0.5 bg-red-600 rotate-45 pointer-events-none" />
                        )}
                        {isSelected && !isOutOfStockColor && (
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              c.colorHex.toLowerCase() === '#ffffff' ? 'bg-black' : 'bg-white'
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Size Selector (Unavailable sizes where stock === 0 visually crossed out and disabled) */}
              <div>
                <div className="flex justify-between items-center text-xs font-semibold text-[#111111] mb-2.5">
                  <div className="flex items-center gap-2">
                    <span>Select Size</span>
                    <span className={`text-[11px] ${isVariantOutOfStock ? 'text-red-600 font-semibold' : 'text-[#767676] font-normal'}`}>
                      {isVariantOutOfStock ? 'Sold Out in this color' : `Stock: ${availableStockForSelection} available`}
                    </span>
                  </div>
                  <button
                    onClick={() => setIsSizeGuideOpen(true)}
                    className="flex items-center gap-1 text-xs text-[#C5A46D] hover:underline"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    <span>Size Guide</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {sizeOptions.map((s) => {
                    const isSelected = selectedSize === s.size;
                    const isOutOfStockSize = !s.inStock;
                    return (
                      <button
                        key={s.size}
                        disabled={isOutOfStockSize}
                        onClick={() => {
                          setSelectedSize(s.size);
                          setQuantity(1);
                        }}
                        className={`px-4 py-2.5 text-xs font-semibold border transition-all ${
                          isSelected && !isOutOfStockSize
                            ? 'bg-[#111111] text-white border-[#111111]'
                            : isOutOfStockSize
                            ? 'border-[#E5E5E5] text-[#767676] line-through bg-[#F8F8F8] opacity-40 cursor-not-allowed'
                            : 'border-[#E5E5E5] text-[#111111] hover:border-[#111111] bg-white'
                        }`}
                      >
                        {s.size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Branch Availability Selector (Dropdown of store branches showing exact stock for selected branch, color, and size) */}
              <div className="p-4 bg-[#F8F8F8] border border-[#E5E5E5] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                    <Store className="w-4 h-4 text-[#C5A46D]" />
                    <span>Branch Stock Availability</span>
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 ${
                      stockAtSelectedBranch > 0
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-stone-200 text-[#767676]'
                    }`}
                  >
                    {stockAtSelectedBranch > 0 ? `${stockAtSelectedBranch} In Stock` : 'Out of Stock Here'}
                  </span>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] text-[#767676] block">Select Retail Boutique:</label>
                  <select
                    value={selectedBranchId}
                    onChange={(e) => setSelectedBranchId(e.target.value)}
                    className="w-full text-xs font-semibold bg-white border border-[#E5E5E5] p-2 text-[#111111] focus:outline-none focus:border-[#111111] cursor-pointer"
                  >
                    {branches.map((b) => {
                      const branchStockQty = getVariantStock(product, selectedColor, selectedSize, b._id);
                      return (
                        <option key={b._id} value={b._id}>
                          {b.name} ({branchStockQty > 0 ? `${branchStockQty} available` : 'Sold out'})
                        </option>
                      );
                    })}
                  </select>
                </div>

                {selectedBranchObj && (
                  <div className="text-[11px] text-[#767676] flex items-center justify-between pt-1 border-t border-[#E5E5E5]">
                    <span>{selectedBranchObj.address}</span>
                    <span className="font-medium text-[#111111]">{selectedBranchObj.phone}</span>
                  </div>
                )}
              </div>

              {/* Quantity Selector & Action Buttons */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-3">
                  {/* Quantity selector (respects available stock) */}
                  <div className="flex items-center border border-[#E5E5E5] h-12 bg-white">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="px-4 text-[#333333] hover:bg-[#F8F8F8] text-base font-semibold"
                      disabled={quantity <= 1 || isVariantOutOfStock}
                      aria-label="Decrease quantity"
                    >
                      -
                    </button>
                    <span className="px-3 text-xs font-bold text-[#111111]">{quantity}</span>
                    <button
                      onClick={() => setQuantity((q) => Math.min(availableStockForSelection, q + 1))}
                      className="px-4 text-[#333333] hover:bg-[#F8F8F8] text-base font-semibold"
                      disabled={quantity >= availableStockForSelection || isVariantOutOfStock}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>

                  {/* Add to Cart button */}
                  <button
                    onClick={handleAddToCart}
                    disabled={isVariantOutOfStock}
                    className={`flex-1 h-12 flex items-center justify-center gap-2 text-xs font-semibold tracking-wider uppercase transition-all shadow-md ${
                      isVariantOutOfStock
                        ? 'bg-[#E5E5E5] text-[#767676] cursor-not-allowed'
                        : 'bg-[#111111] hover:bg-[#222222] text-white'
                    }`}
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>{isVariantOutOfStock ? 'Out of Stock' : 'Add to Shopping Bag'}</span>
                  </button>

                  {/* Add to Favorites toggle button */}
                  <button
                    onClick={() => toggleFavorite(product)}
                    className={`h-12 w-12 flex items-center justify-center border transition-colors ${
                      isFav
                        ? 'border-red-200 bg-red-50 text-red-600'
                        : 'border-[#E5E5E5] text-[#333333] hover:bg-[#F8F8F8]'
                    }`}
                    aria-label="Save to Wishlist"
                  >
                    <Heart className={`w-5 h-5 ${isFav ? 'fill-red-600' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Guarantees Box */}
              <div className="grid grid-cols-3 gap-2 pt-4 border-t border-[#E5E5E5] text-[11px] text-[#767676] text-center">
                <div className="flex flex-col items-center gap-1 p-2">
                  <Truck className="w-4 h-4 text-[#111111]" />
                  <span>Free Shipping Over $200</span>
                </div>
                <div className="flex flex-col items-center gap-1 p-2">
                  <RotateCcw className="w-4 h-4 text-[#111111]" />
                  <span>30-Day Returns</span>
                </div>
                <div className="flex flex-col items-center gap-1 p-2">
                  <Shield className="w-4 h-4 text-[#111111]" />
                  <span>Authenticity Guaranteed</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Information Tabs */}
        <div className="mt-16 bg-white p-8 border border-[#E5E5E5] shadow-xs">
          <div className="flex items-center gap-6 border-b border-[#E5E5E5] pb-4">
            <button
              onClick={() => setActiveTab('details')}
              className={`font-serif text-base sm:text-lg font-medium transition-colors pb-1 ${
                activeTab === 'details'
                  ? 'text-[#111111] font-bold border-b-2 border-[#111111]'
                  : 'text-[#767676] hover:text-[#111111]'
              }`}
            >
              Product Specifications
            </button>

            <button
              onClick={() => setActiveTab('availability')}
              className={`font-serif text-base sm:text-lg font-medium transition-colors pb-1 ${
                activeTab === 'availability'
                  ? 'text-[#111111] font-bold border-b-2 border-[#111111]'
                  : 'text-[#767676] hover:text-[#111111]'
              }`}
            >
              All 3 Branch Stock Levels
            </button>

            <button
              onClick={() => setActiveTab('reviews')}
              className={`font-serif text-base sm:text-lg font-medium transition-colors pb-1 ${
                activeTab === 'reviews'
                  ? 'text-[#111111] font-bold border-b-2 border-[#111111]'
                  : 'text-[#767676] hover:text-[#111111]'
              }`}
            >
              Reviews ({reviewsList.length})
            </button>
          </div>

          <div className="py-6">
            {activeTab === 'details' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs text-[#333333]">
                <div className="space-y-3">
                  <h4 className="font-serif text-base font-bold text-[#111111]">Garment Narrative</h4>
                  <p className="leading-relaxed font-light">{product.description}</p>
                  <p className="leading-relaxed font-light">
                    Engineered according to modern architectural proportions. Made for lasting durability, effortless layering, and superior comfort.
                  </p>
                </div>
                <div className="space-y-3">
                  <h4 className="font-serif text-base font-bold text-[#111111]">Technical Attributes</h4>
                  <ul className="space-y-2 text-[#333333]">
                    <li>• Brand: <strong>{product.brand}</strong></li>
                    <li>• SKU Reference: <strong>{product.sku}</strong></li>
                    <li>• Department: <strong>{product.gender}</strong></li>
                    <li>• Seasonality: <strong>{product.season}</strong></li>
                    <li>• Category: <strong>{categoryName}</strong></li>
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'availability' && (
              <div className="space-y-4">
                <h4 className="font-serif text-base font-bold text-[#111111]">
                  Full Multi-Store Inventory Breakdown for {selectedColor} / {selectedSize}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {branches.map((branch) => {
                    const stock = getVariantStock(product, selectedColor, selectedSize, branch._id);
                    return (
                      <div key={branch._id} className="p-4 border border-[#E5E5E5] bg-[#F8F8F8] space-y-2">
                        <div className="flex items-center justify-between">
                          <h5 className="font-serif text-sm font-bold text-[#111111]">{branch.name}</h5>
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 ${
                              stock > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {stock > 0 ? `${stock} In Stock` : 'Sold Out'}
                          </span>
                        </div>
                        <p className="text-xs text-[#767676]">{branch.address}</p>
                        <p className="text-[11px] text-[#767676] font-medium">{branch.phone}</p>
                        <p className="text-[10px] text-[#767676] pt-1 border-t border-[#E5E5E5]">{branch.workingHours}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-[#E5E5E5]">
                  <div>
                    <h4 className="font-serif text-xl font-bold text-[#111111]">Customer Reviews</h4>
                    <p className="text-xs text-[#767676] mt-0.5">Overall aggregate score: {product.rating.toFixed(1)} / 5.0</p>
                  </div>
                  <button
                    onClick={() => setIsReviewModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#222222]"
                  >
                    <MessageSquarePlus className="w-4 h-4" />
                    <span>Write Review</span>
                  </button>
                </div>

                {reviewsList.length === 0 ? (
                  <p className="text-xs text-[#767676] py-4">No reviews yet for this piece. Be the first client to review it!</p>
                ) : (
                  <div className="space-y-4">
                    {reviewsList.map((rev) => {
                      const rawCust = (rev as unknown as { customerId?: { firstName?: string; lastName?: string } }).customerId;
                      const authorName =
                        rev.author ||
                        (rawCust ? `${rawCust.firstName || ''} ${rawCust.lastName || ''}`.trim() : 'Verified Client');
                      const reviewDate = rev.date || (rev as unknown as { createdAt?: string }).createdAt || new Date().toISOString();

                      return (
                        <div key={rev._id} className="p-4 border border-[#E5E5E5] space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-xs text-[#111111]">{authorName}</span>
                            <span className="text-[11px] text-[#767676]">{formatDate(reviewDate)}</span>
                          </div>
                          <div className="flex text-amber-500">
                            {Array.from({ length: rev.rating }).map((_, i) => (
                              <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                            ))}
                          </div>
                          {rev.title && (
                            <h5 className="font-serif text-sm font-semibold text-[#111111]">{rev.title}</h5>
                          )}
                          <p className="text-xs text-[#333333] font-light leading-relaxed">{rev.comment}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Similar Products Section */}
        {displayedSimilarProducts.length > 0 && (
          <div className="mt-16 pt-12 border-t border-[#E5E5E5]">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block mb-1">
                  Recommendations
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#111111]">
                  Similar Products
                </h3>
              </div>
              <Link
                to={`/catalog?category=${categoryIdStr}`}
                className="text-xs font-semibold uppercase tracking-wider text-[#111111] hover:text-[#C5A46D] transition-colors flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {displayedSimilarProducts.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Size Guide Modal */}
      {isSizeGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111111]/70 backdrop-blur-xs animate-fade-in">
          <div className="bg-white max-w-lg w-full p-6 sm:p-8 relative border border-[#E5E5E5] shadow-2xl">
            <button
              onClick={() => setIsSizeGuideOpen(false)}
              className="absolute top-4 right-4 p-2 text-[#767676] hover:text-[#111111]"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-serif text-xl font-bold text-[#111111] mb-2">Size & Fit Guide</h3>
            <p className="text-xs text-[#767676] mb-4">Standard European & US dimensions for garments.</p>
            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E5E5] text-[#767676] uppercase tracking-wider font-semibold">
                    <th className="py-2">Size</th>
                    <th className="py-2">Chest (in)</th>
                    <th className="py-2">Waist (in)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5] text-[#333333]">
                  <tr><td className="py-2 font-bold">XS</td><td>34 - 36</td><td>27 - 29</td></tr>
                  <tr><td className="py-2 font-bold">S</td><td>36 - 38</td><td>29 - 31</td></tr>
                  <tr><td className="py-2 font-bold">M</td><td>38 - 40</td><td>31 - 33</td></tr>
                  <tr><td className="py-2 font-bold">L</td><td>40 - 42</td><td>33 - 35</td></tr>
                  <tr><td className="py-2 font-bold">XL</td><td>42 - 44</td><td>35 - 38</td></tr>
                </tbody>
              </table>
            </div>
            <div className="mt-6 text-center">
              <button
                onClick={() => setIsSizeGuideOpen(false)}
                className="px-6 py-2.5 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider"
              >
                Close Guide
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Review Submission Modal */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111111]/70 backdrop-blur-xs animate-fade-in">
          <div className="bg-white max-w-lg w-full p-6 sm:p-8 relative border border-[#E5E5E5] shadow-2xl">
            <button
              onClick={() => setIsReviewModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-[#767676] hover:text-[#111111]"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-serif text-xl font-bold text-[#111111] mb-1">Write a Review</h3>
            <p className="text-xs text-[#767676] mb-4">Reviewing: {product.name}</p>

            <form onSubmit={handleReviewSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-[#111111] block mb-1">Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewReview((prev: UserReviewSubmission) => ({ ...prev, rating: star }))}
                      className="p-1 text-amber-400 hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= newReview.rating ? 'fill-amber-400' : 'text-stone-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#111111] block mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  value={newReview.author}
                  onChange={(e) => setNewReview((prev: UserReviewSubmission) => ({ ...prev, author: e.target.value }))}
                  className="w-full bg-[#F8F8F8] border border-[#E5E5E5] p-2 text-xs"
                />
              </div>

              <div>
                <label className="font-semibold text-[#111111] block mb-1">Review Title</label>
                <input
                  type="text"
                  required
                  value={newReview.title}
                  onChange={(e) => setNewReview((prev: UserReviewSubmission) => ({ ...prev, title: e.target.value }))}
                  className="w-full bg-[#F8F8F8] border border-[#E5E5E5] p-2 text-xs"
                />
              </div>

              <div>
                <label className="font-semibold text-[#111111] block mb-1">Comments</label>
                <textarea
                  rows={4}
                  required
                  value={newReview.comment}
                  onChange={(e) => setNewReview((prev: UserReviewSubmission) => ({ ...prev, comment: e.target.value }))}
                  className="w-full bg-[#F8F8F8] border border-[#E5E5E5] p-2 text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsReviewModalOpen(false)}
                  className="px-4 py-2 border border-[#E5E5E5] text-xs font-semibold uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider"
                >
                  Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
