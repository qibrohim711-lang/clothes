import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  SlidersHorizontal,
  X,
  Search,
  Grid3X3,
  LayoutGrid,
  RotateCcw,
} from 'lucide-react';
import { productsAPI, categoriesAPI } from '../services/api';
import { Product, Category, SortOption, GenderType, SeasonType } from '../types';
import { ProductCard } from '../components/common/ProductCard';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { Pagination } from '../components/common/Pagination';
import { EmptyState } from '../components/common/EmptyState';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { QuickViewModal } from '../components/common/QuickViewModal';
import { getProductTotalStock, getCategoryIdString } from '../utils/formatters';

export const CatalogPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // URL parameters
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
  const [maxPrice, setMaxPrice] = useState<number>(800);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [onSaleOnly, setOnSaleOnly] = useState(saleParam);

  // UI States
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [gridColumns, setGridColumns] = useState<3 | 4>(4);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // Live API States
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const ITEMS_PER_PAGE = 8;

  // Load from API on mount
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    Promise.all([productsAPI.getAll({ limit: 150 }), categoriesAPI.getAll()])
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
  }, []);

  // Sync state when URL params change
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

  // Trigger brief simulated skeleton loading on filter changes for ultra-smooth polish
  const triggerLoading = () => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 150);
    return () => clearTimeout(timer);
  };

  // Derive unique options from allProducts
  const allBrands = useMemo(() => {
    return Array.from(new Set(allProducts.map((p) => p.brand))).sort();
  }, [allProducts]);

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
  const gendersList: GenderType[] = ['Men', 'Women', 'Kids', 'Unisex'];

  // Filter products
  const filteredProducts = useMemo(() => {
    return allProducts.filter((product) => {
      // Live search simultaneously by Product Name or Brand Name
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = product.name.toLowerCase().includes(q);
        const matchBrand = product.brand.toLowerCase().includes(q);
        const matchDesc = product.description.toLowerCase().includes(q);
        if (!matchName && !matchBrand && !matchDesc) return false;
      }

      // Category
      if (selectedCategory) {
        const prodCatId = getCategoryIdString(product.categoryId);
        const cat = categories.find((c) => c.slug === selectedCategory || c._id === selectedCategory);
        if (cat && prodCatId !== cat._id && prodCatId !== cat.slug) {
          // If category is Men/Women/Kids, also match gender
          if (cat.slug === 'men' && product.gender !== 'Men' && product.gender !== 'Unisex') return false;
          if (cat.slug === 'women' && product.gender !== 'Women' && product.gender !== 'Unisex') return false;
          if (cat.slug === 'kids' && product.gender !== 'Kids') return false;
          if (cat.slug !== 'men' && cat.slug !== 'women' && cat.slug !== 'kids') {
            if (prodCatId !== cat._id) return false;
          }
        }
      }

      // Gender
      if (selectedGender && selectedGender !== 'All') {
        if (product.gender !== selectedGender && product.gender !== 'Unisex') {
          return false;
        }
      }

      // Season
      if (selectedSeason && product.season !== selectedSeason && product.season !== 'All-Season') {
        return false;
      }

      // Brand
      if (selectedBrand && product.brand !== selectedBrand) {
        return false;
      }

      // Price Range
      const effectivePrice = product.discountPrice || product.price;
      if (effectivePrice < minPrice || effectivePrice > maxPrice) {
        return false;
      }

      // Sizes
      if (selectedSizes.length > 0) {
        const hasSize = product.variants.some((v) => selectedSizes.includes(v.size));
        if (!hasSize) return false;
      }

      // Colors
      if (selectedColors.length > 0) {
        const hasColor = product.variants.some((v) => selectedColors.includes(v.color));
        if (!hasColor) return false;
      }

      // In Stock only
      if (inStockOnly) {
        const totalStock = getProductTotalStock(product);
        if (totalStock <= 0) return false;
      }

      // On Sale only
      if (onSaleOnly && !product.discountPrice) {
        return false;
      }

      return true;
    });
  }, [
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
    allProducts,
    categories,
  ]);

  // Sorting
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

  // Pagination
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
    setMaxPrice(800);
    setInStockOnly(false);
    setOnSaleOnly(false);
    setSortBy('featured');
    setSearchParams({});
    setCurrentPage(1);
    triggerLoading();
  };

  const activeFilterCount =
    (selectedCategory ? 1 : 0) +
    (selectedGender ? 1 : 0) +
    (selectedSeason ? 1 : 0) +
    (selectedBrand ? 1 : 0) +
    selectedSizes.length +
    selectedColors.length +
    (minPrice > 0 || maxPrice < 800 ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (onSaleOnly ? 1 : 0) +
    (searchQuery ? 1 : 0);

  const toggleSize = (size: string) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
    setCurrentPage(1);
    triggerLoading();
  };

  const toggleColor = (colorName: string) => {
    setSelectedColors((prev) =>
      prev.includes(colorName) ? prev.filter((c) => c !== colorName) : [...prev, colorName]
    );
    setCurrentPage(1);
    triggerLoading();
  };

  const currentCategoryObj = categories.find(
    (c) => c.slug === selectedCategory || c._id === selectedCategory
  );
  const pageTitle = currentCategoryObj
    ? currentCategoryObj.name
    : selectedGender
    ? `${selectedGender}'s Collection`
    : 'Atelier Catalog';

  return (
    <div className="bg-[#F8F8F8] min-h-screen py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[
            { label: 'Catalog', href: '/catalog' },
            ...(selectedCategory || selectedGender ? [{ label: pageTitle }] : []),
          ]}
        />

        {/* Page Header */}
        <div className="mt-4 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block mb-1">
                STYLESTORE Atelier
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#111111] tracking-tight">
                {pageTitle}
              </h1>
            </div>
            <p className="text-xs text-[#767676] max-w-sm font-light">
              Showing {sortedProducts.length} pieces engineered with noble European natural fibers and bespoke proportions.
            </p>
          </div>
        </div>

        {/* Action Bar (Search by Product or Brand Name + Sort + Layout) */}
        <div className="bg-white p-4 border border-[#E5E5E5] mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
          {/* Live Search by Product Name or Brand */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#767676] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by Product Name or Brand..."
              className="w-full pl-9 pr-8 py-2 text-xs bg-[#F8F8F8] border border-[#E5E5E5] focus:outline-none focus:border-[#111111] transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#767676] hover:text-[#111111]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between md:justify-end gap-3 flex-wrap">
            {/* Mobile Filter Button */}
            <button
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden flex items-center gap-2 px-3.5 py-2 border border-[#E5E5E5] text-xs font-semibold text-[#111111] bg-white hover:bg-[#F8F8F8]"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="w-4 h-4 bg-[#111111] text-white text-[9px] flex items-center justify-center font-bold">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Sorting Dropdown */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#767676] hidden sm:inline">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as SortOption);
                  triggerLoading();
                }}
                className="text-xs font-semibold bg-[#F8F8F8] border border-[#E5E5E5] px-3 py-2 text-[#111111] focus:outline-none focus:border-[#111111] cursor-pointer"
              >
                <option value="featured">Featured Atelier</option>
                <option value="newest">Newest Arrivals</option>
                <option value="best-selling">Best Selling</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="highest-rated">Highest Rated</option>
              </select>
            </div>

            {/* View Mode Toggle */}
            <div className="hidden lg:flex items-center border border-[#E5E5E5] p-0.5 bg-[#F8F8F8]">
              <button
                onClick={() => setGridColumns(3)}
                className={`p-1.5 transition-colors ${
                  gridColumns === 3 ? 'bg-white text-[#111111] shadow-2xs' : 'text-[#767676] hover:text-[#111111]'
                }`}
                title="3 Columns"
              >
                <Grid3X3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setGridColumns(4)}
                className={`p-1.5 transition-colors ${
                  gridColumns === 4 ? 'bg-white text-[#111111] shadow-2xs' : 'text-[#767676] hover:text-[#111111]'
                }`}
                title="4 Columns"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Active Filter Pills Bar */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-6 text-xs">
            <span className="text-[#767676] font-medium">Applied:</span>

            {selectedCategory && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-[#E5E5E5] text-[#111111]">
                <span>Category: {pageTitle}</span>
                <button onClick={() => setSelectedCategory('')}><X className="w-3 h-3" /></button>
              </span>
            )}

            {selectedGender && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-[#E5E5E5] text-[#111111]">
                <span>Gender: {selectedGender}</span>
                <button onClick={() => setSelectedGender('')}><X className="w-3 h-3" /></button>
              </span>
            )}

            {selectedBrand && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-[#E5E5E5] text-[#111111]">
                <span>Brand: {selectedBrand}</span>
                <button onClick={() => setSelectedBrand('')}><X className="w-3 h-3" /></button>
              </span>
            )}

            {selectedSeason && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-[#E5E5E5] text-[#111111]">
                <span>Season: {selectedSeason}</span>
                <button onClick={() => setSelectedSeason('')}><X className="w-3 h-3" /></button>
              </span>
            )}

            {selectedSizes.map((size) => (
              <span key={size} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-[#E5E5E5] text-[#111111]">
                <span>Size: {size}</span>
                <button onClick={() => toggleSize(size)}><X className="w-3 h-3" /></button>
              </span>
            ))}

            {selectedColors.map((color) => (
              <span key={color} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-[#E5E5E5] text-[#111111]">
                <span>Color: {color}</span>
                <button onClick={() => toggleColor(color)}><X className="w-3 h-3" /></button>
              </span>
            ))}

            {onSaleOnly && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#F8F4EE] border border-[#C5A46D] text-[#111111] font-semibold">
                <span>Sale Only</span>
                <button onClick={() => setOnSaleOnly(false)}><X className="w-3 h-3 text-[#C5A46D]" /></button>
              </span>
            )}

            {inStockOnly && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-300 text-emerald-800 font-semibold">
                <span>In Stock Only</span>
                <button onClick={() => setInStockOnly(false)}><X className="w-3 h-3 text-emerald-700" /></button>
              </span>
            )}

            <button
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#C5A46D] hover:underline ml-2"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Clear All ({activeFilterCount})</span>
            </button>
          </div>
        )}

        {/* Main Layout: Sidebar Filters + Products Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Desktop Filter Sidebar */}
          <aside className="hidden lg:block lg:col-span-1 space-y-6">
            <div className="bg-white p-6 border border-[#E5E5E5] shadow-xs space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#E5E5E5]">
                <span className="font-serif text-sm font-bold uppercase tracking-wider text-[#111111]">
                  Filter Archive
                </span>
                {activeFilterCount > 0 && (
                  <button onClick={handleResetFilters} className="text-xs text-[#C5A46D] hover:underline">
                    Clear All
                  </button>
                )}
              </div>

              {/* 1. Category */}
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#767676] mb-2.5">
                  Category
                </h4>
                <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
                  <button
                    onClick={() => {
                      setSelectedCategory('');
                      triggerLoading();
                    }}
                    className={`w-full text-left px-2 py-1.5 text-xs font-medium transition-colors flex justify-between ${
                      !selectedCategory ? 'bg-[#111111] text-white' : 'text-[#333333] hover:bg-[#F8F8F8]'
                    }`}
                  >
                    <span>All Categories</span>
                    <span>{allProducts.length}</span>
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat._id}
                      onClick={() => {
                        setSelectedCategory(cat.slug);
                        triggerLoading();
                      }}
                      className={`w-full text-left px-2 py-1.5 text-xs font-medium transition-colors flex justify-between capitalize ${
                        selectedCategory === cat.slug ? 'bg-[#111111] text-white' : 'text-[#333333] hover:bg-[#F8F8F8]'
                      }`}
                    >
                      <span>{cat.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Gender */}
              <div className="pt-4 border-t border-[#E5E5E5]">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#767676] mb-2.5">
                  Gender
                </h4>
                <div className="grid grid-cols-2 gap-1.5">
                  {['All', ...gendersList].map((g) => (
                    <button
                      key={g}
                      onClick={() => {
                        setSelectedGender(g === 'All' ? '' : g);
                        triggerLoading();
                      }}
                      className={`py-1.5 px-2 text-xs font-medium border text-center transition-colors ${
                        (g === 'All' && !selectedGender) || selectedGender === g
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'border-[#E5E5E5] text-[#333333] hover:border-[#111111]'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Price Range (Min/Max inputs + Slider) */}
              <div className="pt-4 border-t border-[#E5E5E5]">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#767676]">
                    Price Range
                  </h4>
                  <span className="text-xs font-semibold text-[#111111]">
                    ${minPrice} - ${maxPrice}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div>
                    <label className="text-[10px] text-[#767676] block mb-0.5">Min ($)</label>
                    <input
                      type="number"
                      min="0"
                      max={maxPrice}
                      value={minPrice}
                      onChange={(e) => {
                        setMinPrice(Number(e.target.value));
                        triggerLoading();
                      }}
                      className="w-full p-1.5 text-xs border border-[#E5E5E5] bg-[#F8F8F8]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-[#767676] block mb-0.5">Max ($)</label>
                    <input
                      type="number"
                      min={minPrice}
                      max="1000"
                      value={maxPrice}
                      onChange={(e) => {
                        setMaxPrice(Number(e.target.value));
                        triggerLoading();
                      }}
                      className="w-full p-1.5 text-xs border border-[#E5E5E5] bg-[#F8F8F8]"
                    />
                  </div>
                </div>

                <input
                  type="range"
                  min="0"
                  max="800"
                  step="25"
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(Number(e.target.value));
                    triggerLoading();
                  }}
                  className="w-full accent-[#111111] cursor-pointer"
                />
              </div>

              {/* 4. Color Swatches */}
              <div className="pt-4 border-t border-[#E5E5E5]">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#767676] mb-2.5">
                  Color Swatches
                </h4>
                <div className="flex flex-wrap gap-2">
                  {allAvailableColors.map((c) => {
                    const isSelected = selectedColors.includes(c.color);
                    return (
                      <button
                        key={c.color}
                        onClick={() => toggleColor(c.color)}
                        className={`w-6 h-6 rounded-full border-2 transition-transform ${
                          isSelected ? 'ring-2 ring-offset-2 ring-[#111111] scale-110' : 'border-[#E5E5E5] hover:scale-105'
                        }`}
                        style={{ backgroundColor: c.colorHex }}
                        title={c.color}
                      />
                    );
                  })}
                </div>
              </div>

              {/* 5. Sizes */}
              <div className="pt-4 border-t border-[#E5E5E5]">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#767676] mb-2.5">
                  Size
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {allAvailableSizes.map((size) => {
                    const isSelected = selectedSizes.includes(size);
                    return (
                      <button
                        key={size}
                        onClick={() => toggleSize(size)}
                        className={`px-2 py-1 text-xs border transition-colors ${
                          isSelected ? 'bg-[#111111] text-white border-[#111111]' : 'border-[#E5E5E5] text-[#333333] hover:border-[#111111]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 6. Brand */}
              <div className="pt-4 border-t border-[#E5E5E5]">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#767676] mb-2.5">
                  Brand Line
                </h4>
                <div className="space-y-1">
                  <button
                    onClick={() => {
                      setSelectedBrand('');
                      triggerLoading();
                    }}
                    className={`w-full text-left px-2 py-1 text-xs font-medium ${
                      !selectedBrand ? 'font-bold text-[#111111]' : 'text-[#767676] hover:text-[#111111]'
                    }`}
                  >
                    All Lines
                  </button>
                  {allBrands.map((brand) => (
                    <button
                      key={brand}
                      onClick={() => {
                        setSelectedBrand(brand);
                        triggerLoading();
                      }}
                      className={`w-full text-left px-2 py-1 text-xs font-medium ${
                        selectedBrand === brand ? 'font-bold text-[#111111]' : 'text-[#767676] hover:text-[#111111]'
                      }`}
                    >
                      {brand}
                    </button>
                  ))}
                </div>
              </div>

              {/* 7. Season */}
              <div className="pt-4 border-t border-[#E5E5E5]">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#767676] mb-2.5">
                  Season
                </h4>
                <div className="grid grid-cols-2 gap-1.5">
                  {['All', ...seasonsList].map((s) => (
                    <button
                      key={s}
                      onClick={() => {
                        setSelectedSeason(s === 'All' ? '' : s);
                        triggerLoading();
                      }}
                      className={`py-1 px-2 text-xs border text-center transition-colors ${
                        (s === 'All' && !selectedSeason) || selectedSeason === s
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'border-[#E5E5E5] text-[#333333] hover:border-[#111111]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* 8. Toggles: Discounted & In Stock */}
              <div className="pt-4 border-t border-[#E5E5E5] space-y-2.5">
                <label className="flex items-center justify-between cursor-pointer text-xs font-medium text-[#333333]">
                  <span>Discounted Items Only</span>
                  <input
                    type="checkbox"
                    checked={onSaleOnly}
                    onChange={(e) => {
                      setOnSaleOnly(e.target.checked);
                      triggerLoading();
                    }}
                    className="w-4 h-4 accent-[#111111] cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between cursor-pointer text-xs font-medium text-[#333333]">
                  <span>In Stock Only</span>
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => {
                      setInStockOnly(e.target.checked);
                      triggerLoading();
                    }}
                    className="w-4 h-4 accent-[#111111] cursor-pointer"
                  />
                </label>
              </div>
            </div>
          </aside>

          {/* Product Grid Area */}
          <main className="lg:col-span-3">
            {isLoading ? (
              <SkeletonLoader count={8} type="card" />
            ) : sortedProducts.length === 0 ? (
              <div className="bg-white p-12 border border-[#E5E5E5] shadow-xs">
                <EmptyState
                  title="No pieces match your filter criteria"
                  description="Try broadening your search, adjusting the price slider, or resetting color and size filters."
                  actionText="Clear All Filters"
                  onActionClick={handleResetFilters}
                />
              </div>
            ) : (
              <>
                <div
                  className={`grid gap-6 ${
                    gridColumns === 3
                      ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3'
                      : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4'
                  }`}
                >
                  {paginatedProducts.map((product) => (
                    <ProductCard
                      key={product._id}
                      product={product}
                      onQuickView={(p) => setQuickViewProduct(p)}
                    />
                  ))}
                </div>

                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={sortedProducts.length}
                  itemsPerPage={ITEMS_PER_PAGE}
                  onPageChange={(page) => {
                    setCurrentPage(page);
                    window.scrollTo({ top: 300, behavior: 'smooth' });
                    triggerLoading();
                  }}
                />
              </>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Slide-Over Filter Drawer */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden lg:hidden animate-fade-in">
          <div
            className="absolute inset-0 bg-[#111111]/60 backdrop-blur-xs"
            onClick={() => setIsMobileFilterOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
              <div className="flex items-center justify-between p-5 border-b border-[#E5E5E5]">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[#111111]" />
                  <h3 className="font-serif text-lg font-bold text-[#111111]">Filters</h3>
                </div>
                <button
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="p-1.5 text-[#767676] hover:text-[#111111]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
                {/* Category */}
                <div>
                  <h4 className="font-bold uppercase tracking-wider text-[#767676] mb-2">Category</h4>
                  <div className="grid grid-cols-2 gap-1.5">
                    {categories.map((cat) => (
                      <button
                        key={cat._id}
                        onClick={() => setSelectedCategory(cat.slug)}
                        className={`p-2 border text-left font-medium capitalize ${
                          selectedCategory === cat.slug ? 'bg-[#111111] text-white border-[#111111]' : 'border-[#E5E5E5] text-[#333333]'
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Toggles */}
                <div className="space-y-3 pt-3 border-t border-[#E5E5E5]">
                  <label className="flex items-center justify-between font-medium">
                    <span>Discounted Items Only</span>
                    <input
                      type="checkbox"
                      checked={onSaleOnly}
                      onChange={(e) => setOnSaleOnly(e.target.checked)}
                      className="w-4 h-4 accent-[#111111]"
                    />
                  </label>
                  <label className="flex items-center justify-between font-medium">
                    <span>In Stock Only</span>
                    <input
                      type="checkbox"
                      checked={inStockOnly}
                      onChange={(e) => setInStockOnly(e.target.checked)}
                      className="w-4 h-4 accent-[#111111]"
                    />
                  </label>
                </div>
              </div>

              <div className="p-4 border-t border-[#E5E5E5] bg-[#F8F8F8] flex gap-3">
                <button
                  onClick={handleResetFilters}
                  className="w-1/2 py-3 border border-[#111111] text-xs font-semibold uppercase tracking-wider text-[#111111]"
                >
                  Clear All
                </button>
                <button
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="w-1/2 py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider"
                >
                  Show Results ({sortedProducts.length})
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
};
