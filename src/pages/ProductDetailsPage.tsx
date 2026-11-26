import React, { useState, useMemo, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, ChevronDown, Ruler, X, MessageSquarePlus, Star } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { productsAPI, branchesAPI, reviewsAPI } from '../services/api';
import { Review, UserReviewSubmission, Product, Branch } from '../types';
import {
  formatCurrency,
  calculateDiscountPercentage,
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
import { ImageReveal, StaggerGrid, StaggerItem, LUXURY_EASE } from '../components/common/MotionPrimitives';

type AccordionSection = 'description' | 'branches' | 'shipping' | 'reviews';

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

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [selectedBranchId, setSelectedBranchId] = useState<string>('');
  const [openAccordion, setOpenAccordion] = useState<AccordionSection>('description');

  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewsList, setReviewsList] = useState<Review[]>([]);

  const [newReview, setNewReview] = useState<UserReviewSubmission>({
    author: '',
    rating: 5,
    title: '',
    comment: '',
    fitFeedback: 'True to Size',
  });

  const colorOptions = useMemo(() => (product ? getAvailableColors(product) : []), [product]);
  const sizeOptions = useMemo(
    () => (product ? getAvailableSizesForColor(product, selectedColor) : []),
    [product, selectedColor]
  );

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
      if (branches.length > 0 && !selectedBranchId) {
        setSelectedBranchId(branches[0]._id);
      }
    }
  }, [product, branches, selectedBranchId]);

  if (isLoading) {
    return (
      <div className="py-32 flex justify-center items-center min-h-[60vh] bg-[#FFFFFF]">
        <div className="w-6 h-6 border border-[#0A0A0A] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="py-20 max-w-[1440px] mx-auto px-5">
        <ErrorState
          title="Piece Unavailable"
          message="This silhouette may have been archived from the current seasonal edition."
        />
      </div>
    );
  }

  const isFav = isFavorite(product._id);
  const discountPercent = calculateDiscountPercentage(product.price, product.discountPrice);
  const categoryName = getCategoryName(product.categoryId);
  const categoryIdStr = getCategoryIdString(product.categoryId);
  const currentColorObj = colorOptions.find((c) => c.color === selectedColor) || colorOptions[0];

  const availableStockForSelection = getVariantStock(product, selectedColor, selectedSize);
  const isVariantOutOfStock = availableStockForSelection <= 0;

  const selectedBranchObj = branches.find((b) => b._id === selectedBranchId) || branches[0];
  const stockAtSelectedBranch = selectedBranchObj
    ? getVariantStock(product, selectedColor, selectedSize, selectedBranchObj._id)
    : availableStockForSelection;

  const displayedSimilarProducts: Product[] = similarProducts.slice(0, 4);

  const handleColorSelect = (color: string) => {
    setSelectedColor(color);
    const newSizes = getAvailableSizesForColor(product, color);
    const stillInStock = newSizes.find((s) => s.size === selectedSize && s.inStock);
    if (!stillInStock) {
      const firstInStock = newSizes.find((s) => s.inStock)?.size || newSizes[0]?.size || '';
      setSelectedSize(firstInStock);
    }
    setQuantity(1);
  };

  const handleAddToCart = () => {
    if (!selectedColor || !selectedSize) {
      showToast({
        type: 'error',
        title: 'Selection Required',
        message: 'Select a color and size before adding to bag.',
      });
      return;
    }

    if (isVariantOutOfStock) {
      showToast({
        type: 'error',
        title: 'Out of Stock',
        message: `${product.name} in ${selectedColor} (${selectedSize}) is currently sold out.`,
      });
      return;
    }

    addToCart({
      productId: product._id,
      name: product.name,
      slug: product.slug,
      image: product.images[0],
      price: product.discountPrice || product.price,
      discountPrice: product.discountPrice,
      originalPrice: product.discountPrice ? product.price : undefined,
      color: selectedColor,
      colorHex: currentColorObj?.colorHex || '#0A0A0A',
      size: selectedSize,
      quantity,
      maxStock: availableStockForSelection,
      sku: `${product.sku}-${selectedColor}-${selectedSize}`,
    });
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReview.comment.trim()) {
      showToast({ type: 'error', title: 'Comment Required', message: 'Please write your review commentary.' });
      return;
    }

    if (!isAuthenticated) {
      showToast({ type: 'info', title: 'Sign In Required', message: 'Sign in to publish a verified review.' });
      return;
    }

    try {
      const res = await reviewsAPI.create(product._id, newReview.rating, newReview.comment.trim());
      if (res.productRating) {
        setProduct((prev) =>
          prev ? { ...prev, rating: res.productRating, reviewCount: res.productReviewCount } : prev
        );
      }

      const createdReview: Review = {
        _id: `rev_${Date.now()}`,
        author: user ? `${user.firstName} ${user.lastName}`.trim() : 'Verified Client',
        rating: newReview.rating,
        date: new Date().toISOString(),
        title: newReview.title.trim(),
        comment: newReview.comment.trim(),
        verifiedPurchase: true,
        fitFeedback: newReview.fitFeedback,
      };

      setReviewsList((prev) => [createdReview, ...prev]);
      setIsReviewModalOpen(false);
      setNewReview({ author: '', rating: 5, title: '', comment: '', fitFeedback: 'True to Size' });
      showToast({ type: 'success', title: 'Review Published', message: 'Thank you for your feedback.' });
    } catch {
      showToast({ type: 'error', title: 'Error', message: 'Could not submit review.' });
    }
  };

  const toggleAccordion = (sec: AccordionSection) => {
    setOpenAccordion((prev) => (prev === sec ? sec : sec));
  };

  return (
    <div className="bg-[#FFFFFF]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-6 pb-20">
        <Breadcrumbs
          items={[
            { label: product.gender, href: `/catalog?gender=${product.gender}` },
            { label: categoryName, href: `/catalog?category=${categoryIdStr}` },
            { label: product.name },
          ]}
        />

        {/* Editorial Vertical Gallery (Left) + Sticky Purchase Panel (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 mt-6 items-start">
          {/* Left 7 Cols: Vertical High-Fashion Gallery on Desktop / Swapper on Mobile */}
          <div className="lg:col-span-7">
            {/* Desktop Vertical Lookbook Stack */}
            <div className="hidden lg:flex flex-col gap-4">
              {product.images.map((img, idx) => (
                <ImageReveal
                  key={idx}
                  src={img}
                  alt={`${product.name} view ${idx + 1}`}
                  immediate={idx === 0}
                  className="aspect-[3/4] w-full bg-[#F4F4F2]"
                />
              ))}
            </div>

            {/* Mobile Single-Stage + Thumbnails */}
            <div className="lg:hidden space-y-3">
              <div className="aspect-[3/4] w-full bg-[#F4F4F2] overflow-hidden">
                <img
                  src={product.images[activeImageIndex] || product.images[0]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
              {product.images.length > 1 && (
                <div className="grid grid-cols-5 gap-2">
                  {product.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`aspect-[3/4] bg-[#F4F4F2] border ${
                        activeImageIndex === idx ? 'border-[#0A0A0A]' : 'border-[#E6E6E4] opacity-60'
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right 5 Cols: Sticky Purchase Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-7 pt-2">
            {/* Header Info */}
            <div className="border-b border-[#E6E6E4] pb-6 space-y-3">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[#737373]">
                <span>{product.brand}</span>
                <span>SKU {product.sku}</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-light tracking-[-0.02em] text-[#0A0A0A]">
                {product.name}
              </h1>

              <div className="flex items-baseline gap-3 pt-1 tabular-nums">
                {product.discountPrice && product.discountPrice < product.price ? (
                  <>
                    <span className="text-xl font-medium text-[#991B1B]">
                      {formatCurrency(product.discountPrice)}
                    </span>
                    <span className="text-sm text-[#737373] line-through">
                      {formatCurrency(product.price)}
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.16em] text-[#991B1B] ml-1">
                      (-{discountPercent}%)
                    </span>
                  </>
                ) : (
                  <span className="text-xl font-medium text-[#0A0A0A]">
                    {formatCurrency(product.price)}
                  </span>
                )}
              </div>
            </div>

            {/* Color Selection */}
            <div className="space-y-3">
              <span className="text-[10px] uppercase tracking-[0.18em] text-[#737373] block">
                Color — <strong className="text-[#0A0A0A] font-medium">{selectedColor}</strong>
              </span>
              <div className="flex items-center gap-3">
                {colorOptions.map((c) => {
                  const isSelected = selectedColor === c.color;
                  const disabled = !c.inStock;
                  return (
                    <button
                      key={c.color}
                      disabled={disabled}
                      onClick={() => handleColorSelect(c.color)}
                      className={`w-7 h-7 rounded-full border relative transition-all ${
                        isSelected
                          ? 'ring-1 ring-offset-2 ring-[#0A0A0A] border-[#0A0A0A]'
                          : 'border-[#E6E6E4]'
                      } ${disabled ? 'opacity-25 cursor-not-allowed' : ''}`}
                      style={{ backgroundColor: c.colorHex }}
                      title={c.color}
                    />
                  );
                })}
              </div>
            </div>

            {/* Sharp 1px Size Boxes with Diagonal Strike Line on Sold Out */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em]">
                <span className="text-[#737373]">
                  Select Size —{' '}
                  <strong className={isVariantOutOfStock ? 'text-[#991B1B]' : 'text-[#0A0A0A] font-medium'}>
                    {isVariantOutOfStock ? 'Sold Out' : `${availableStockForSelection} Available`}
                  </strong>
                </span>

                <button
                  onClick={() => setIsSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1 text-[#0A0A0A] hover:opacity-60 transition-opacity underline"
                >
                  <Ruler className="w-3 h-3" strokeWidth={1.35} />
                  <span>Size Guide</span>
                </button>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                {sizeOptions.map((s) => {
                  const isSelected = selectedSize === s.size;
                  const out = !s.inStock;
                  return (
                    <button
                      key={s.size}
                      disabled={out}
                      onClick={() => {
                        setSelectedSize(s.size);
                        setQuantity(1);
                      }}
                      className={`relative py-3 text-xs uppercase tracking-[0.12em] border transition-colors overflow-hidden ${
                        isSelected && !out
                          ? 'bg-[#0A0A0A] text-[#FFFFFF] border-[#0A0A0A] font-medium'
                          : out
                          ? 'bg-[#F4F4F2] text-[#737373] border-[#E6E6E4] opacity-50 cursor-not-allowed'
                          : 'bg-[#FFFFFF] text-[#0A0A0A] border-[#E6E6E4] hover:border-[#0A0A0A]'
                      }`}
                    >
                      <span>{s.size}</span>
                      {out && (
                        <svg
                          className="absolute inset-0 w-full h-full pointer-events-none"
                          viewBox="0 0 100 100"
                          preserveAspectRatio="none"
                        >
                          <line x1="0" y1="100" x2="100" y2="0" stroke="#737373" strokeWidth="1.2" />
                        </svg>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity + Tactile Add To Bag + Save */}
            <div className="space-y-3 pt-2">
              <div className="flex items-stretch gap-3">
                <div className="flex items-center border border-[#E6E6E4] h-12">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1 || isVariantOutOfStock}
                    className="px-3.5 h-full text-sm hover:bg-[#F4F4F2] disabled:opacity-30"
                  >
                    −
                  </button>
                  <span className="px-3 text-xs font-medium tabular-nums">{quantity}</span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(availableStockForSelection, q + 1))}
                    disabled={quantity >= availableStockForSelection || isVariantOutOfStock}
                    className="px-3.5 h-full text-sm hover:bg-[#F4F4F2] disabled:opacity-30"
                  >
                    +
                  </button>
                </div>

                <motion.button
                  whileTap={{ scale: 0.99 }}
                  onClick={handleAddToCart}
                  disabled={isVariantOutOfStock}
                  className="flex-1 h-12 bg-[#0A0A0A] hover:bg-[#1A1A1A] disabled:bg-[#F4F4F2] disabled:text-[#737373] text-[#FFFFFF] text-[11px] uppercase tracking-[0.2em] font-medium transition-colors"
                >
                  {isVariantOutOfStock ? 'OUT OF STOCK' : 'ADD TO BAG'}
                </motion.button>

                <button
                  onClick={() => toggleFavorite(product)}
                  aria-label="Toggle wishlist"
                  className="w-12 h-12 border border-[#E6E6E4] hover:border-[#0A0A0A] flex items-center justify-center transition-colors"
                >
                  <Heart
                    className={`w-4 h-4 ${isFav ? 'fill-[#0A0A0A] text-[#0A0A0A]' : 'text-[#0A0A0A]'}`}
                    strokeWidth={1.35}
                  />
                </button>
              </div>
            </div>

            {/* Smooth Editorial Accordion Drawers */}
            <div className="border-t border-[#E6E6E4] divide-y divide-[#E6E6E4]">
              {/* 1. Description */}
              <div>
                <button
                  onClick={() => toggleAccordion('description')}
                  className="w-full py-4 flex items-center justify-between text-[11px] uppercase tracking-[0.18em] font-medium text-[#0A0A0A]"
                >
                  <span>Description &amp; Fit</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-300 ${
                      openAccordion === 'description' ? 'rotate-180' : ''
                    }`}
                    strokeWidth={1.35}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {openAccordion === 'description' && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: LUXURY_EASE }}
                      className="overflow-hidden"
                    >
                      <div className="pb-5 text-xs text-[#737373] font-light leading-relaxed space-y-2">
                        <p>{product.description}</p>
                        <p className="text-[11px] pt-1 text-[#1A1A1A]">
                          {product.gender} • {product.season} • {categoryName}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* 2. Multi-Branch Stock Availability */}
              <div>
                <button
                  onClick={() => toggleAccordion('branches')}
                  className="w-full py-4 flex items-center justify-between text-[11px] uppercase tracking-[0.18em] font-medium text-[#0A0A0A]"
                >
                  <span>Boutique Availability ({branches.length})</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-300 ${
                      openAccordion === 'branches' ? 'rotate-180' : ''
                    }`}
                    strokeWidth={1.35}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {openAccordion === 'branches' && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: LUXURY_EASE }}
                      className="overflow-hidden"
                    >
                      <div className="pb-5 space-y-3 text-xs">
                        <select
                          value={selectedBranchObj?._id || ''}
                          onChange={(e) => setSelectedBranchId(e.target.value)}
                          className="w-full p-2.5 border border-[#E6E6E4] bg-[#F4F4F2] text-xs font-medium focus:border-[#0A0A0A] outline-none"
                        >
                          {branches.map((b) => {
                            const qty = getVariantStock(product, selectedColor, selectedSize, b._id);
                            return (
                              <option key={b._id} value={b._id}>
                                {b.name} — {qty > 0 ? `${qty} In Stock` : 'Unavailable'}
                              </option>
                            );
                          })}
                        </select>

                        {selectedBranchObj && (
                          <div className="p-3 bg-[#F4F4F2] text-[11px] space-y-1">
                            <p className="font-medium text-[#0A0A0A]">
                              {stockAtSelectedBranch > 0
                                ? `${stockAtSelectedBranch} unit(s) available in ${selectedColor} / ${selectedSize}`
                                : `Unavailable at ${selectedBranchObj.name}`}
                            </p>
                            <p className="text-[#737373]">{selectedBranchObj.address}</p>
                            <p className="text-[#737373]">{selectedBranchObj.workingHours}</p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* 3. Shipping & Returns */}
              <div>
                <button
                  onClick={() => toggleAccordion('shipping')}
                  className="w-full py-4 flex items-center justify-between text-[11px] uppercase tracking-[0.18em] font-medium text-[#0A0A0A]"
                >
                  <span>Shipping &amp; Returns</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-300 ${
                      openAccordion === 'shipping' ? 'rotate-180' : ''
                    }`}
                    strokeWidth={1.35}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {openAccordion === 'shipping' && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: LUXURY_EASE }}
                      className="overflow-hidden"
                    >
                      <div className="pb-5 text-xs text-[#737373] font-light space-y-1.5 leading-relaxed">
                        <p>Complimentary in-store pickup within 2 hours at any STYLESTORE salon.</p>
                        <p>White-glove courier delivery within 24–48 hours and 30-day complimentary returns.</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* 4. Client Reviews */}
              <div>
                <button
                  onClick={() => toggleAccordion('reviews')}
                  className="w-full py-4 flex items-center justify-between text-[11px] uppercase tracking-[0.18em] font-medium text-[#0A0A0A]"
                >
                  <span>
                    Client Reviews ({reviewsList.length}) • {product.rating.toFixed(1)}/5
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-300 ${
                      openAccordion === 'reviews' ? 'rotate-180' : ''
                    }`}
                    strokeWidth={1.35}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {openAccordion === 'reviews' && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: LUXURY_EASE }}
                      className="overflow-hidden"
                    >
                      <div className="pb-5 space-y-4 text-xs">
                        <button
                          onClick={() => setIsReviewModalOpen(true)}
                          className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[#0A0A0A] border border-[#0A0A0A] px-4 py-2 hover:bg-[#0A0A0A] hover:text-[#FFFFFF] transition-colors"
                        >
                          <MessageSquarePlus className="w-3.5 h-3.5" strokeWidth={1.35} />
                          <span>Write Review</span>
                        </button>

                        {reviewsList.length === 0 ? (
                          <p className="text-[#737373] font-light">No verified client notes yet.</p>
                        ) : (
                          <div className="space-y-3">
                            {reviewsList.map((rev) => {
                              const rawCust = (rev as unknown as { customerId?: { firstName?: string; lastName?: string } }).customerId;
                              const authorName =
                                rev.author ||
                                (rawCust ? `${rawCust.firstName || ''} ${rawCust.lastName || ''}`.trim() : 'Client');
                              const reviewDate = rev.date || (rev as unknown as { createdAt?: string }).createdAt || new Date().toISOString();

                              return (
                                <div key={rev._id} className="p-3.5 border border-[#E6E6E4] space-y-1.5">
                                  <div className="flex items-center justify-between">
                                    <span className="font-medium text-[#0A0A0A]">{authorName}</span>
                                    <span className="text-[10px] text-[#737373]">{formatDate(reviewDate)}</span>
                                  </div>
                                  <div className="flex gap-0.5 text-[#0A0A0A]">
                                    {Array.from({ length: rev.rating }).map((_, i) => (
                                      <Star key={i} className="w-3 h-3 fill-[#0A0A0A]" />
                                    ))}
                                  </div>
                                  <p className="text-[#737373] font-light leading-relaxed">{rev.comment}</p>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* Similar / Curated Pairings */}
        {displayedSimilarProducts.length > 0 && (
          <div className="mt-24 pt-16 border-t border-[#E6E6E4]">
            <div className="flex items-end justify-between mb-10">
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#737373] block mb-2">
                  Curated Pairings
                </span>
                <h2 className="text-2xl font-light tracking-[-0.02em] text-[#0A0A0A] uppercase">
                  Complementing Pieces
                </h2>
              </div>
              <Link
                to={`/catalog?category=${categoryIdStr}`}
                className="text-[11px] uppercase tracking-[0.18em] editorial-underline text-[#0A0A0A]"
              >
                VIEW ALL
              </Link>
            </div>

            <StaggerGrid className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
              {displayedSimilarProducts.map((sim) => (
                <StaggerItem key={sim._id}>
                  <ProductCard product={sim} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        )}
      </div>

      {/* Size Guide Modal */}
      {isSizeGuideOpen && (
        <div
          onClick={() => setIsSizeGuideOpen(false)}
          className="fixed inset-0 z-50 bg-[#0A0A0A]/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FFFFFF] max-w-lg w-full p-8 border border-[#E6E6E4]"
          >
            <div className="flex justify-between items-center pb-4 border-b border-[#E6E6E4] mb-5">
              <span className="text-[11px] uppercase tracking-[0.2em] font-medium text-[#0A0A0A]">
                Atelier Sizing Architecture
              </span>
              <button onClick={() => setIsSizeGuideOpen(false)}>
                <X className="w-5 h-5" strokeWidth={1.35} />
              </button>
            </div>
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E6E6E4] text-[10px] uppercase tracking-[0.16em] text-[#737373]">
                  <th className="py-2.5">Size</th>
                  <th className="py-2.5">EU</th>
                  <th className="py-2.5">Chest (cm)</th>
                  <th className="py-2.5">Waist (cm)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E6E4] tabular-nums">
                <tr><td className="py-2.5 font-medium">XS</td><td>44</td><td>86–90</td><td>70–74</td></tr>
                <tr><td className="py-2.5 font-medium">S</td><td>46</td><td>90–94</td><td>74–78</td></tr>
                <tr><td className="py-2.5 font-medium">M</td><td>48</td><td>94–98</td><td>78–82</td></tr>
                <tr><td className="py-2.5 font-medium">L</td><td>50</td><td>98–102</td><td>82–86</td></tr>
                <tr><td className="py-2.5 font-medium">XL</td><td>52</td><td>102–106</td><td>86–92</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {isReviewModalOpen && (
        <div
          onClick={() => setIsReviewModalOpen(false)}
          className="fixed inset-0 z-50 bg-[#0A0A0A]/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FFFFFF] max-w-md w-full p-8 border border-[#E6E6E4]"
          >
            <div className="flex justify-between items-center pb-4 border-b border-[#E6E6E4] mb-5">
              <span className="text-[11px] uppercase tracking-[0.2em] font-medium text-[#0A0A0A]">
                Publish Review
              </span>
              <button onClick={() => setIsReviewModalOpen(false)}>
                <X className="w-5 h-5" strokeWidth={1.35} />
              </button>
            </div>
            <form onSubmit={handleReviewSubmit} className="space-y-4 text-xs">
              <div>
                <label className="text-[10px] uppercase tracking-[0.16em] text-[#737373] block mb-2">
                  Rating
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setNewReview({ ...newReview, rating: star })}
                      className={`p-2 border ${
                        newReview.rating >= star ? 'border-[#0A0A0A] bg-[#0A0A0A] text-[#FFFFFF]' : 'border-[#E6E6E4]'
                      }`}
                    >
                      {star}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-[0.16em] text-[#737373] block mb-2">
                  Commentary *
                </label>
                <textarea
                  rows={4}
                  required
                  value={newReview.comment}
                  onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                  className="w-full p-3 border border-[#E6E6E4] bg-[#F4F4F2] focus:border-[#0A0A0A] outline-none"
                  placeholder="Share fit, fabric handfeel, and tailoring impressions..."
                />
              </div>
              <button
                type="submit"
                className="w-full py-3.5 bg-[#0A0A0A] text-[#FFFFFF] text-[11px] uppercase tracking-[0.18em] font-medium hover:bg-[#1A1A1A]"
              >
                Submit Review
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
