import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, Search } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { productsAPI, categoriesAPI } from '../services/api';
import { Product, Category, SortOption, GenderType, SeasonType } from '../types';
import { ProductCard } from '../components/common/ProductCard';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { Pagination } from '../components/common/Pagination';
import { EmptyState } from '../components/common/EmptyState';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { MaskedReveal, LUXURY_EASE } from '../components/common/EkonMotion';
import { getProductTotalStock, getCategoryIdString } from '../utils/formatters';

export const CatalogPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const categoryParam = searchParams.get('category') || '';
  const genderParam = (searchParams.get('gender') as GenderType) || '';
  const seasonParam = (searchParams.get('season') as SeasonType) || '';
  const brandParam = searchParams.get('brand') || '';
  const sortParam = (searchParams.get('sort') as SortOption) || 'featured';
  const queryParam = searchParams.get('q') || '';
  const saleParam = searchParams.get('sale') === 'true';

  // Filter States
  const [searchQuery, setSearchQuery] = useState(queryParam);
  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [selectedGender, setSelectedGender] = useState<string>(genderParam);
  const [selectedSeason, setSelectedSeason] = useState<string>(seasonParam);
  const [selectedBrand, setSelectedBrand] = useState<string>(brandParam);
  const [sortBy, setSortBy] = useState<SortOption>(sortParam);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(1500);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [onSaleOnly, setOnSaleOnly] = useState(saleParam);

  // UI States
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [gridColumns, setGridColumns] = useState<3 | 4>(4);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  // Live API States
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const ITEMS_PER_PAGE = 12;

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || '');
    setSelectedGender(searchParams.get('gender') || '');
    setSelectedSeason(searchParams.get('season') || '');
    setSelectedBrand(searchParams.get('brand') || '');
    setSortBy((searchParams.get('sort') as SortOption) || 'featured');
    setSearchQuery(searchParams.get('q') || '');
    setOnSaleOnly(searchParams.get('sale') === 'true');
    setCurrentPage(1);
  }, [searchParams]);

  // Fetch products via Backend API whenever genderParam changes (?gender=Women / ?gender=Men)
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    const apiParams: Record<string, string | number> = { limit: 150 };
    if (selectedGender && selectedGender !== 'All') {
      apiParams.gender = selectedGender;
    }

    Promise.all([productsAPI.getAll(apiParams), categoriesAPI.getAll()])
      .then(([res, cats]) => {
        if (!isMounted) return;
        setAllProducts(res.products || []);
        setCategories(cats || []);
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [selectedGender]);

  const allBrands = useMemo(() => Array.from(new Set(allProducts.map((p) => p.brand))).sort(), [allProducts]);

  const allAvailableSizes = useMemo(() => {
    const sizeSet = new Set<string>();
    allProducts.forEach((p) => p.variants.forEach((v) => sizeSet.add(v.size)));
    return Array.from(sizeSet).sort();
  }, [allProducts]);

  const allAvailableColors = useMemo(() => {
    const map = new Map<string, string>();
    allProducts.forEach((p) => p.variants.forEach((v) => map.set(v.color, v.colorHex)));
    return Array.from(map.entries()).map(([color, colorHex]) => ({ color, colorHex }));
  }, [allProducts]);

  const seasonsList: SeasonType[] = ['Spring', 'Summer', 'Autumn', 'Winter', 'All-Season'];
  const gendersList: GenderType[] = ['Women', 'Men', 'Kids', 'Unisex'];

  const filteredProducts = useMemo(() => {
    return allProducts.filter((product) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = product.name.toLowerCase().includes(q);
        const matchBrand = product.brand.toLowerCase().includes(q);
        const matchDesc = product.description.toLowerCase().includes(q);
        if (!matchName && !matchBrand && !matchDesc) return false;
      }

      if (selectedCategory) {
        const prodCatId = getCategoryIdString(product.categoryId);
        const cat = categories.find((c) => c.slug === selectedCategory || c._id === selectedCategory);
        if (cat && prodCatId !== cat._id && prodCatId !== cat.slug) {
          if (cat.slug === 'men' && product.gender !== 'Men' && product.gender !== 'Unisex') return false;
          if (cat.slug === 'women' && product.gender !== 'Women' && product.gender !== 'Unisex') return false;
          if (cat.slug === 'kids' && product.gender !== 'Kids') return false;
          if (cat.slug !== 'men' && cat.slug !== 'women' && cat.slug !== 'kids') {
            if (prodCatId !== cat._id) return false;
          }
        }
      }

      if (selectedGender && selectedGender !== 'All') {
        if (product.gender.toLowerCase() !== selectedGender.toLowerCase()) {
          return false;
        }
      }

      if (selectedSeason && product.season !== selectedSeason && product.season !== 'All-Season') {
        return false;
      }

      if (selectedBrand && product.brand !== selectedBrand) {
        return false;
      }

      const effectivePrice = product.discountPrice || product.price;
      if (effectivePrice < minPrice || effectivePrice > maxPrice) {
        return false;
      }

      if (selectedSizes.length > 0) {
        const hasSize = product.variants.some((v) => selectedSizes.includes(v.size));
        if (!hasSize) return false;
      }

      if (selectedColors.length > 0) {
        const hasColor = product.variants.some((v) => selectedColors.includes(v.color));
        if (!hasColor) return false;
      }

      if (inStockOnly && getProductTotalStock(product) <= 0) {
        return false;
      }

      if (onSaleOnly && (!product.discountPrice || product.discountPrice >= product.price)) {
        return false;
      }

      return true;
    });
  }, [
    allProducts,
    categories,
    searchQuery,
    selectedCategory,
    selectedGender,
    selectedSeason,
    selectedBrand,
    minPrice,
    maxPrice,
    selectedSizes,
    selectedColors,
    inStockOnly,
    onSaleOnly,
  ]);

  const sortedProducts = useMemo(() => {
    const list = [...filteredProducts];
    switch (sortBy) {
      case 'price-asc':
        return list.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
      case 'price-desc':
        return list.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
      case 'newest':
        return list.sort((a, b) => (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0));
      case 'best-selling':
        return list.sort((a, b) => (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0));
      case 'highest-rated':
        return list.sort((a, b) => b.rating - a.rating);
      case 'featured':
      default:
        return list;
    }
  }, [filteredProducts, sortBy]);

  const totalPages = Math.ceil(sortedProducts.length / ITEMS_PER_PAGE);
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return sortedProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [sortedProducts, currentPage]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setSelectedGender('');
    setSelectedSeason('');
    setSelectedBrand('');
    setSelectedSizes([]);
    setSelectedColors([]);
    setMinPrice(0);
    setMaxPrice(1500);
    setInStockOnly(false);
    setOnSaleOnly(false);
    setSortBy('featured');
    setSearchParams({});
    setCurrentPage(1);
  };

  const updateGenderParam = (genderValue: string) => {
    const next = new URLSearchParams(searchParams);
    if (genderValue) {
      next.set('gender', genderValue);
    } else {
      next.delete('gender');
    }
    setSearchParams(next);
  };

  const activeFilterCount =
    (selectedCategory ? 1 : 0) +
    (selectedGender ? 1 : 0) +
    (selectedSeason ? 1 : 0) +
    (selectedBrand ? 1 : 0) +
    selectedSizes.length +
    selectedColors.length +
    (minPrice > 0 || maxPrice < 1500 ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (onSaleOnly ? 1 : 0) +
    (searchQuery ? 1 : 0);

  const toggleSize = (size: string) => {
    setSelectedSizes((prev) => (prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]));
    setCurrentPage(1);
  };

  const toggleColor = (colorName: string) => {
    setSelectedColors((prev) =>
      prev.includes(colorName) ? prev.filter((c) => c !== colorName) : [...prev, colorName]
    );
    setCurrentPage(1);
  };

  const currentCategoryObj = categories.find(
    (c) => c.slug === selectedCategory || c._id === selectedCategory
  );
  const pageTitle = selectedGender
    ? selectedGender.toUpperCase()
    : currentCategoryObj
    ? currentCategoryObj.name.toUpperCase()
    : onSaleOnly
    ? 'ARCHIVE SALE'
    : 'COLLECTION';

  return (
    <div className="bg-[#FAFAFA] dark:bg-[#050505] text-[#0A0A0A] dark:text-white min-h-screen transition-colors duration-300">
      {/* Minimalist Editorial Header */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-8 pb-10">
        <Breadcrumbs
          items={[
            { label: 'Collection', href: '/catalog' },
            ...(selectedGender || currentCategoryObj ? [{ label: pageTitle }] : []),
          ]}
        />

        <div className="mt-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <MaskedReveal immediate>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.03em] uppercase">
              {pageTitle}
            </h1>
          </MaskedReveal>
          <span className="text-[11px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E] tabular-nums">
            {sortedProducts.length} {sortedProducts.length === 1 ? 'Piece' : 'Pieces'}
          </span>
        </div>
      </div>

      {/* Sticky Liquid Glass Filter & Sort Toolbar */}
      <div className="sticky top-[62px] sm:top-[66px] z-30 bg-white/70 dark:bg-[#0A0A0A]/70 backdrop-blur-xl saturate-150 border-y border-black/[0.12] dark:border-white/[0.14]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 sm:gap-6">
            <button
              onClick={() => setIsFilterDrawerOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#F2F2F0] dark:bg-[#111111] border border-black/[0.12] dark:border-white/[0.14] text-[11px] uppercase tracking-[0.16em] font-semibold hover:opacity-80 transition-opacity"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.45} />
              <span>Filter +</span>
              {activeFilterCount > 0 && (
                <span className="text-[10px] text-[#6E6E6E] dark:text-[#8E8E8E] tabular-nums">
                  ({activeFilterCount})
                </span>
              )}
            </button>

            <div className="hidden md:flex items-center rounded-lg border border-black/[0.12] dark:border-white/[0.14] bg-[#F2F2F0]/60 dark:bg-[#111111]/60 px-3 py-1.5 w-64">
              <Search className="w-3.5 h-3.5 text-[#6E6E6E] dark:text-[#8E8E8E] mr-2" strokeWidth={1.45} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="SEARCH IN COLLECTION"
                className="w-full bg-transparent text-[10px] uppercase tracking-[0.16em] placeholder:text-[#6E6E6E] dark:placeholder:text-[#8E8E8E] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-5">
            {/* Column Switcher on Desktop */}
            <div className="hidden lg:flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E]">
              <button
                onClick={() => setGridColumns(3)}
                className={`px-2.5 py-1 rounded-lg transition-colors ${
                  gridColumns === 3
                    ? 'bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] font-semibold'
                    : 'hover:text-current'
                }`}
              >
                3 Col
              </button>
              <button
                onClick={() => setGridColumns(4)}
                className={`px-2.5 py-1 rounded-lg transition-colors ${
                  gridColumns === 4
                    ? 'bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] font-semibold'
                    : 'hover:text-current'
                }`}
              >
                4 Col
              </button>
            </div>

            {/* Sort By Dropdown */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E] hidden sm:inline">
                Sort:
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="px-3 py-1.5 rounded-lg bg-[#F2F2F0] dark:bg-[#111111] border border-black/[0.12] dark:border-white/[0.14] text-[11px] uppercase tracking-[0.14em] font-semibold focus:outline-none cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="best-selling">Best Sellers</option>
                <option value="price-asc">Price: Low–High</option>
                <option value="price-desc">Price: High–Low</option>
                <option value="highest-rated">Top Rated</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Product Lookbook Grid */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-10 text-[10px] uppercase tracking-[0.16em]">
            {selectedGender && (
              <button
                onClick={() => updateGenderParam('')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F2F2F0] dark:bg-[#111111] border border-black/[0.12] dark:border-white/[0.14] hover:border-current transition-colors"
              >
                <span>{selectedGender}</span>
                <X className="w-3 h-3" strokeWidth={1.45} />
              </button>
            )}
            {selectedCategory && (
              <button
                onClick={() => setSelectedCategory('')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F2F2F0] dark:bg-[#111111] border border-black/[0.12] dark:border-white/[0.14] hover:border-current transition-colors"
              >
                <span>{currentCategoryObj?.name || selectedCategory}</span>
                <X className="w-3 h-3" strokeWidth={1.45} />
              </button>
            )}
            {selectedSizes.map((s) => (
              <button
                key={s}
                onClick={() => toggleSize(s)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F2F2F0] dark:bg-[#111111] border border-black/[0.12] dark:border-white/[0.14] hover:border-current transition-colors"
              >
                <span>Size {s}</span>
                <X className="w-3 h-3" strokeWidth={1.45} />
              </button>
            ))}
            {onSaleOnly && (
              <button
                onClick={() => setOnSaleOnly(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-500/50 text-red-500"
              >
                <span>Archive Sale</span>
                <X className="w-3 h-3" strokeWidth={1.45} />
              </button>
            )}
            <button
              onClick={handleResetFilters}
              className="px-3 py-1.5 text-[#6E6E6E] dark:text-[#8E8E8E] hover:text-current underline"
            >
              Clear All
            </button>
          </div>
        )}

        {isLoading ? (
          <SkeletonLoader type="card" count={8} />
        ) : paginatedProducts.length === 0 ? (
          <div className="py-16">
            <EmptyState
              title="No matching garments"
              description="Adjust your active filters or explore our full seasonal archive."
              actionText="Reset Filters"
              onAction={handleResetFilters}
            />
          </div>
        ) : (
          <motion.div
            layout
            className={`grid gap-x-6 gap-y-12 ${
              gridColumns === 3
                ? 'grid-cols-2 lg:grid-cols-3'
                : 'grid-cols-2 lg:grid-cols-4'
            }`}
          >
            {paginatedProducts.map((product) => (
              <motion.div
                layout
                key={product._id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: LUXURY_EASE }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </motion.div>
        )}

        {totalPages > 1 && (
          <div className="mt-16 pt-4 border-t border-black/[0.12] dark:border-white/[0.14]">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={sortedProducts.length}
              itemsPerPage={ITEMS_PER_PAGE}
              onPageChange={(page) => {
                setCurrentPage(page);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </div>
        )}
      </div>

      {/* Animated Slide-Over Filter Drawer */}
      <AnimatePresence>
        {isFilterDrawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: LUXURY_EASE }}
            onClick={() => setIsFilterDrawerOpen(false)}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end p-3"
          >
            <motion.aside
              initial={{ x: '105%' }}
              animate={{ x: 0 }}
              exit={{ x: '105%' }}
              transition={{ duration: 0.5, ease: LUXURY_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl bg-[#FAFAFA] dark:bg-[#111111] text-[#0A0A0A] dark:text-white border border-black/[0.12] dark:border-white/[0.14] h-full flex flex-col justify-between overflow-hidden shadow-2xl"
            >
              <div className="px-6 py-5 border-b border-black/[0.12] dark:border-white/[0.14] flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-[0.2em] font-semibold">
                  Refine Selection
                </span>
                <button
                  onClick={() => setIsFilterDrawerOpen(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10"
                  aria-label="Close filters"
                >
                  <X className="w-4 h-4" strokeWidth={1.45} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8 text-xs">
                {/* Department / Gender */}
                <div>
                  <span className="text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E] block mb-3">
                    Department
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {gendersList.map((g) => (
                      <button
                        key={g}
                        onClick={() => {
                          updateGenderParam(selectedGender === g ? '' : g);
                          setCurrentPage(1);
                        }}
                        className={`py-2.5 rounded-lg border text-[11px] uppercase tracking-[0.14em] transition-colors ${
                          selectedGender === g
                            ? 'bg-[#0A0A0A] text-[#FFFFFF] border-[#0A0A0A] dark:bg-white dark:text-[#050505] dark:border-white font-semibold'
                            : 'border-black/[0.12] dark:border-white/[0.14] hover:border-current'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Categories */}
                <div>
                  <span className="text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E] block mb-3">
                    Category
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {categories
                      .filter((c) => !['men', 'women', 'kids'].includes(c.slug))
                      .map((cat) => (
                        <button
                          key={cat._id}
                          onClick={() => {
                            setSelectedCategory(selectedCategory === cat.slug ? '' : cat.slug);
                            setCurrentPage(1);
                          }}
                          className={`px-3 py-1.5 rounded-lg border text-[11px] uppercase tracking-[0.14em] transition-colors ${
                            selectedCategory === cat.slug
                              ? 'bg-[#0A0A0A] text-[#FFFFFF] border-[#0A0A0A] dark:bg-white dark:text-[#050505] dark:border-white font-semibold'
                              : 'border-black/[0.12] dark:border-white/[0.14] hover:border-current'
                          }`}
                        >
                          {cat.name}
                        </button>
                      ))}
                  </div>
                </div>

                {/* Sizes */}
                {allAvailableSizes.length > 0 && (
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E] block mb-3">
                      Size
                    </span>
                    <div className="grid grid-cols-4 gap-2">
                      {allAvailableSizes.map((size) => (
                        <button
                          key={size}
                          onClick={() => toggleSize(size)}
                          className={`py-2.5 rounded-lg border text-[11px] font-semibold transition-colors ${
                            selectedSizes.includes(size)
                              ? 'bg-[#0A0A0A] text-[#FFFFFF] border-[#0A0A0A] dark:bg-white dark:text-[#050505] dark:border-white'
                              : 'border-black/[0.12] dark:border-white/[0.14] hover:border-current'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Color Circles */}
                {allAvailableColors.length > 0 && (
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E] block mb-3">
                      Palette
                    </span>
                    <div className="flex flex-wrap gap-3">
                      {allAvailableColors.map((c) => {
                        const active = selectedColors.includes(c.color);
                        return (
                          <button
                            key={c.color}
                            onClick={() => toggleColor(c.color)}
                            className={`w-7 h-7 rounded-full border transition-all ${
                              active
                                ? 'ring-2 ring-offset-2 ring-[#0A0A0A] dark:ring-white dark:ring-offset-[#111111]'
                                : 'border-black/20 dark:border-white/25'
                            }`}
                            style={{ backgroundColor: c.colorHex }}
                            title={c.color}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Season & Brand */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E] block mb-2">
                      Season
                    </label>
                    <select
                      value={selectedSeason}
                      onChange={(e) => {
                        setSelectedSeason(e.target.value);
                        setCurrentPage(1);
                      }}
                      className="w-full p-2.5 rounded-lg border border-black/[0.12] dark:border-white/[0.14] bg-[#F2F2F0] dark:bg-[#050505] text-[11px] outline-none"
                    >
                      <option value="">All</option>
                      {seasonsList.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E] block mb-2">
                      House / Brand
                    </label>
                    <select
                      value={selectedBrand}
                      onChange={(e) => {
                        setSelectedBrand(e.target.value);
                        setCurrentPage(1);
                      }}
                      className="w-full p-2.5 rounded-lg border border-black/[0.12] dark:border-white/[0.14] bg-[#F2F2F0] dark:bg-[#050505] text-[11px] outline-none"
                    >
                      <option value="">All</option>
                      {allBrands.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Price Range */}
                <div>
                  <div className="flex justify-between text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E] mb-3">
                    <span>Max Price</span>
                    <span className="text-[#0A0A0A] dark:text-white font-semibold">${maxPrice}</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="1500"
                    step="25"
                    value={maxPrice}
                    onChange={(e) => {
                      setMaxPrice(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="w-full accent-[#0A0A0A] dark:accent-white cursor-pointer"
                  />
                </div>

                {/* Toggles */}
                <div className="space-y-3 pt-4 border-t border-black/[0.1] dark:border-white/[0.12]">
                  <label className="flex items-center justify-between cursor-pointer py-1">
                    <span className="text-[11px] uppercase tracking-[0.14em]">In Stock Only</span>
                    <input
                      type="checkbox"
                      checked={inStockOnly}
                      onChange={(e) => {
                        setInStockOnly(e.target.checked);
                        setCurrentPage(1);
                      }}
                      className="accent-[#0A0A0A] dark:accent-white"
                    />
                  </label>
                  <label className="flex items-center justify-between cursor-pointer py-1">
                    <span className="text-[11px] uppercase tracking-[0.14em] text-[#991B1B] dark:text-red-400">
                      Archive Sale Pieces
                    </span>
                    <input
                      type="checkbox"
                      checked={onSaleOnly}
                      onChange={(e) => {
                        setOnSaleOnly(e.target.checked);
                        setCurrentPage(1);
                      }}
                      className="accent-[#0A0A0A] dark:accent-white"
                    />
                  </label>
                </div>
              </div>

              <div className="p-6 border-t border-black/[0.12] dark:border-white/[0.14] grid grid-cols-2 gap-3 bg-[#F2F2F0] dark:bg-[#050505]">
                <button
                  onClick={handleResetFilters}
                  className="py-3.5 rounded-lg border border-black/[0.15] dark:border-white/[0.2] hover:border-current text-[11px] uppercase tracking-[0.16em] font-semibold transition-colors"
                >
                  Clear All
                </button>
                <button
                  onClick={() => setIsFilterDrawerOpen(false)}
                  className="py-3.5 rounded-lg bg-[#0A0A0A] text-[#FFFFFF] dark:bg-white dark:text-[#050505] text-[11px] uppercase tracking-[0.16em] font-bold hover:opacity-85 transition-opacity"
                >
                  View ({sortedProducts.length})
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
