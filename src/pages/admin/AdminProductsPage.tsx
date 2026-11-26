import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Power,
  X,
  Loader2,
  Package,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { productsAPI, categoriesAPI, branchesAPI, ProductCreatePayload } from '../../services/api';
import { Product, Category, Branch, GenderType, SeasonType, Variant } from '../../types';
import { formatCurrency } from '../../utils/formatters';

const GENDERS: GenderType[] = ['Men', 'Women', 'Kids', 'Unisex'];
const SEASONS: SeasonType[] = ['Spring', 'Summer', 'Autumn', 'Winter', 'All-Season'];

export const AdminProductsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [sortBy, setSortBy] = useState('newest');

  // Create/Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [formState, setFormState] = useState<{
    name: string;
    brand: string;
    sku: string;
    categoryId: string;
    gender: GenderType;
    season: SeasonType;
    price: string;
    discountPrice: string;
    description: string;
    isNewArrival: boolean;
    isBestSeller: boolean;
    isActive: boolean;
    images: string[];
    variants: Variant[];
    initialBranchId: string;
    initialStockQty: string;
  }>({
    name: '',
    brand: 'STYLESTORE Atelier',
    sku: '',
    categoryId: '',
    gender: 'Women',
    season: 'Autumn',
    price: '',
    discountPrice: '',
    description: '',
    isNewArrival: true,
    isBestSeller: false,
    isActive: true,
    images: [''],
    variants: [{ color: 'Noir Black', colorHex: '#111111', size: 'M', sku: '' }],
    initialBranchId: '',
    initialStockQty: '10',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const branchScope = user?.role === 'branch_admin' && user.branchId ? user.branchId : undefined;
      const [prodRes, catList, branchList] = await Promise.all([
        productsAPI.getAll({
          includeInactive: true,
          limit: 100,
          sort: sortBy,
          ...(searchQuery ? { search: searchQuery } : {}),
          ...(categoryFilter ? { category: categoryFilter } : {}),
          ...(branchScope ? { branchId: branchScope } : {}),
        }),
        categoriesAPI.getAll(true),
        branchesAPI.getAll(true),
      ]);

      setProducts(prodRes.products || []);
      setCategories(catList || []);
      setBranches(branchList || []);
    } catch (err) {
      console.error('[AdminProducts] Load error:', err);
      showToast({
        type: 'error',
        title: 'Load Failed',
        message: 'Could not retrieve products from server.',
      });
    } finally {
      setLoading(false);
    }
  }, [searchQuery, categoryFilter, sortBy, user?.role, user?.branchId, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreateModal = () => {
    setEditingProduct(null);
    const defaultCat = categories[0]?._id || '';
    const defaultBranch = user?.branchId || branches[0]?._id || '';
    setFormState({
      name: '',
      brand: 'STYLESTORE Atelier',
      sku: `STY-${Math.floor(1000 + Math.random() * 9000)}`,
      categoryId: defaultCat,
      gender: 'Women',
      season: 'Autumn',
      price: '',
      discountPrice: '',
      description: '',
      isNewArrival: true,
      isBestSeller: false,
      isActive: true,
      images: ['https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&q=80'],
      variants: [{ color: 'Noir Black', colorHex: '#111111', size: 'M', sku: `STY-BLK-M-${Date.now().toString().slice(-3)}` }],
      initialBranchId: defaultBranch,
      initialStockQty: '10',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    const catId =
      typeof product.categoryId === 'object' && product.categoryId !== null
        ? (product.categoryId as Category)._id
        : product.categoryId;

    setFormState({
      name: product.name,
      brand: product.brand,
      sku: product.sku,
      categoryId: catId || categories[0]?._id || '',
      gender: product.gender,
      season: product.season,
      price: String(product.price),
      discountPrice: product.discountPrice ? String(product.discountPrice) : '',
      description: product.description,
      isNewArrival: product.isNewArrival,
      isBestSeller: product.isBestSeller,
      isActive: product.isActive,
      images: product.images.length > 0 ? [...product.images] : [''],
      variants: product.variants.length > 0 ? [...product.variants] : [{ color: 'Black', colorHex: '#111111', size: 'M', sku: `${product.sku}-BLK-M` }],
      initialBranchId: user?.branchId || branches[0]?._id || '',
      initialStockQty: '10',
    });
    setIsModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedImages = formState.images.map((u) => u.trim()).filter(Boolean);
    if (cleanedImages.length === 0) {
      showToast({ type: 'error', title: 'Missing Image', message: 'Please provide at least one image URL.' });
      return;
    }

    const cleanedVariants = formState.variants
      .filter((v) => v.color.trim() && v.size.trim())
      .map((v, idx) => ({
        color: v.color.trim(),
        colorHex: v.colorHex || '#111111',
        size: v.size.trim(),
        sku: v.sku.trim() || `${formState.sku}-${idx + 1}`,
      }));

    if (cleanedVariants.length === 0) {
      showToast({ type: 'error', title: 'Missing Variant', message: 'Add at least one color/size variant.' });
      return;
    }

    const payload: ProductCreatePayload = {
      name: formState.name.trim(),
      brand: formState.brand.trim(),
      sku: formState.sku.trim(),
      categoryId: formState.categoryId,
      gender: formState.gender,
      season: formState.season,
      price: Number(formState.price),
      discountPrice: formState.discountPrice ? Number(formState.discountPrice) : null,
      description: formState.description.trim(),
      images: cleanedImages,
      variants: cleanedVariants,
      isNewArrival: formState.isNewArrival,
      isBestSeller: formState.isBestSeller,
      isActive: formState.isActive,
    };

    if (!editingProduct && formState.initialBranchId && Number(formState.initialStockQty) >= 0) {
      payload.initialStock = cleanedVariants.map((v) => ({
        branchId: formState.initialBranchId,
        color: v.color,
        size: v.size,
        stock: Number(formState.initialStockQty) || 0,
      }));
    }

    setIsSaving(true);
    try {
      if (editingProduct) {
        await productsAPI.update(editingProduct._id, payload);
        showToast({ type: 'success', title: 'Product Updated', message: `${payload.name} updated.` });
      } else {
        await productsAPI.create(payload);
        showToast({ type: 'success', title: 'Product Created', message: `${payload.name} published to catalog.` });
      }
      setIsModalOpen(false);
      await loadData();
    } catch (err: unknown) {
      const errMsg =
        (err as { response?: { data?: { message?: string } } }).response?.data?.message ||
        'Could not save product. Ensure SKU is unique.';
      showToast({ type: 'error', title: 'Save Failed', message: errMsg });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = async (product: Product) => {
    try {
      await productsAPI.update(product._id, { isActive: !product.isActive });
      showToast({
        type: 'success',
        title: product.isActive ? 'Product Deactivated' : 'Product Activated',
        message: product.name,
      });
      await loadData();
    } catch {
      showToast({ type: 'error', title: 'Action Failed', message: 'Unable to update product status.' });
    }
  };

  const handleHardDelete = async (product: Product) => {
    if (!window.confirm(`Permanently delete "${product.name}"? This fails safely if present in historical orders.`)) {
      return;
    }
    try {
      await productsAPI.delete(product._id, true);
      showToast({ type: 'success', title: 'Deleted', message: `${product.name} permanently removed.` });
      await loadData();
    } catch (err: unknown) {
      const errMsg =
        (err as { response?: { data?: { message?: string } } }).response?.data?.message ||
        'Could not delete product.';
      showToast({ type: 'error', title: 'Delete Blocked', message: errMsg });
    }
  };

  const displayedProducts = products.filter((p) => {
    if (statusFilter === 'active') return p.isActive;
    if (statusFilter === 'inactive') return !p.isActive;
    return true;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block mb-1">
            Catalog Management
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#111111]">
            Products ({displayedProducts.length})
          </h1>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#111111] hover:bg-black text-white text-xs font-semibold uppercase tracking-wider transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 text-[#C5A46D]" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white border border-[#E5E5E5] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#767676] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, brand, SKU..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-[#F8F8F8] border border-[#E5E5E5] focus:border-[#111111] outline-hidden"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="text-xs px-3 py-2 bg-[#F8F8F8] border border-[#E5E5E5] focus:border-[#111111] outline-hidden"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
          className="text-xs px-3 py-2 bg-[#F8F8F8] border border-[#E5E5E5] focus:border-[#111111] outline-hidden"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active Only</option>
          <option value="inactive">Inactive / Soft-Deleted</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="text-xs px-3 py-2 bg-[#F8F8F8] border border-[#E5E5E5] focus:border-[#111111] outline-hidden"
        >
          <option value="newest">Sort: Newest First</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="popular">Best Sellers</option>
        </select>
      </div>

      {/* Data Table */}
      <div className="bg-white border border-[#E5E5E5] shadow-2xs overflow-x-auto">
        {loading ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-7 h-7 animate-spin text-[#C5A46D]" />
          </div>
        ) : displayedProducts.length === 0 ? (
          <div className="py-16 text-center text-xs text-[#767676]">
            <Package className="w-10 h-10 mx-auto mb-2 text-[#E5E5E5]" />
            <p>No products matching your filters.</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8F8F8] border-b border-[#E5E5E5] text-[10px] uppercase tracking-wider text-[#767676]">
                <th className="py-3 px-4 font-bold">Piece</th>
                <th className="py-3 px-4 font-bold">SKU / Category</th>
                <th className="py-3 px-4 font-bold">Price</th>
                <th className="py-3 px-4 font-bold text-center">Variants</th>
                <th className="py-3 px-4 font-bold text-right">Stock</th>
                <th className="py-3 px-4 font-bold text-center">Status</th>
                <th className="py-3 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F0F0]">
              {displayedProducts.map((prod) => {
                const catName =
                  prod.categoryId && typeof prod.categoryId === 'object'
                    ? (prod.categoryId as unknown as Category).name
                    : categories.find((c) => c._id === prod.categoryId)?.name || 'Category';

                return (
                  <tr key={prod._id} className="hover:bg-[#FAFAFA]">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={prod.images[0]}
                          alt={prod.name}
                          className="w-11 h-14 object-cover bg-stone-100 border border-[#E5E5E5] shrink-0"
                        />
                        <div className="min-w-[160px]">
                          <p className="font-semibold text-[#111111] line-clamp-1">{prod.name}</p>
                          <p className="text-[10px] uppercase tracking-wider text-[#767676]">
                            {prod.brand} • {prod.gender}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-mono text-[#111111]">{prod.sku}</p>
                      <p className="text-[11px] text-[#767676]">{catName}</p>
                    </td>
                    <td className="py-3 px-4">
                      {prod.discountPrice && prod.discountPrice < prod.price ? (
                        <div>
                          <span className="font-bold text-[#C5A46D]">{formatCurrency(prod.discountPrice)}</span>
                          <span className="block text-[10px] line-through text-[#767676]">
                            {formatCurrency(prod.price)}
                          </span>
                        </div>
                      ) : (
                        <span className="font-bold text-[#111111]">{formatCurrency(prod.price)}</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="px-2 py-0.5 bg-[#F8F8F8] border border-[#E5E5E5] font-mono">
                        {prod.variants?.length || 0}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold">
                      {prod.totalStock ?? 0}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => handleToggleActive(prod)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border transition-colors ${
                          prod.isActive
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-neutral-100 text-neutral-600 border-neutral-300 hover:bg-neutral-200'
                        }`}
                        title="Toggle Active / Soft Delete"
                      >
                        <Power className="w-3 h-3" />
                        <span>{prod.isActive ? 'Active' : 'Inactive'}</span>
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                      <button
                        onClick={() => openEditModal(prod)}
                        className="p-1.5 border border-[#E5E5E5] hover:border-[#111111] text-[#111111] transition-colors inline-flex items-center"
                        title="Edit Product"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      {user?.role === 'super_admin' && (
                        <button
                          onClick={() => handleHardDelete(prod)}
                          className="p-1.5 border border-red-200 hover:bg-red-50 text-red-600 transition-colors inline-flex items-center"
                          title="Hard Delete (if no historical orders)"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Create / Edit Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#111111]/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-[#E5E5E5] shadow-2xl">
            <div className="sticky top-0 bg-white px-6 py-4 border-b border-[#E5E5E5] flex items-center justify-between z-10">
              <h2 className="font-serif text-xl font-bold text-[#111111]">
                {editingProduct ? `Edit: ${editingProduct.name}` : 'Create New Couture Piece'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-[#767676] hover:text-[#111111]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#111111] mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] focus:border-[#111111] outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#111111] mb-1">Brand *</label>
                  <input
                    type="text"
                    required
                    value={formState.brand}
                    onChange={(e) => setFormState({ ...formState, brand: e.target.value })}
                    className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] focus:border-[#111111] outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#111111] mb-1">SKU *</label>
                  <input
                    type="text"
                    required
                    value={formState.sku}
                    onChange={(e) => setFormState({ ...formState, sku: e.target.value })}
                    className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] focus:border-[#111111] outline-hidden font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#111111] mb-1">Category *</label>
                  <select
                    required
                    value={formState.categoryId}
                    onChange={(e) => setFormState({ ...formState, categoryId: e.target.value })}
                    className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] focus:border-[#111111] outline-hidden"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#111111] mb-1">Gender *</label>
                  <select
                    value={formState.gender}
                    onChange={(e) => setFormState({ ...formState, gender: e.target.value as GenderType })}
                    className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] focus:border-[#111111] outline-hidden"
                  >
                    {GENDERS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#111111] mb-1">Season *</label>
                  <select
                    value={formState.season}
                    onChange={(e) => setFormState({ ...formState, season: e.target.value as SeasonType })}
                    className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] focus:border-[#111111] outline-hidden"
                  >
                    {SEASONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#111111] mb-1">Price (USD) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={formState.price}
                    onChange={(e) => setFormState({ ...formState, price: e.target.value })}
                    className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] focus:border-[#111111] outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#111111] mb-1">Discount Price (Optional)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formState.discountPrice}
                    onChange={(e) => setFormState({ ...formState, discountPrice: e.target.value })}
                    placeholder="Leave empty for no markdown"
                    className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] focus:border-[#111111] outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#111111] mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={formState.description}
                  onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                  className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] focus:border-[#111111] outline-hidden"
                />
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="flex items-center gap-2 font-medium">
                  <input
                    type="checkbox"
                    checked={formState.isNewArrival}
                    onChange={(e) => setFormState({ ...formState, isNewArrival: e.target.checked })}
                  />
                  <span>New Arrival</span>
                </label>
                <label className="flex items-center gap-2 font-medium">
                  <input
                    type="checkbox"
                    checked={formState.isBestSeller}
                    onChange={(e) => setFormState({ ...formState, isBestSeller: e.target.checked })}
                  />
                  <span>Best Seller</span>
                </label>
                <label className="flex items-center gap-2 font-medium">
                  <input
                    type="checkbox"
                    checked={formState.isActive}
                    onChange={(e) => setFormState({ ...formState, isActive: e.target.checked })}
                  />
                  <span>Active (Visible in Storefront)</span>
                </label>
              </div>

              {/* Images URLs */}
              <div className="pt-3 border-t border-[#E5E5E5] space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-[#111111]">Product Images (URLs)</label>
                  <button
                    type="button"
                    onClick={() => setFormState({ ...formState, images: [...formState.images, ''] })}
                    className="text-[11px] font-bold text-[#C5A46D] hover:underline uppercase"
                  >
                    + Add Image URL
                  </button>
                </div>
                {formState.images.map((url, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="url"
                      value={url}
                      onChange={(e) => {
                        const updated = [...formState.images];
                        updated[idx] = e.target.value;
                        setFormState({ ...formState, images: updated });
                      }}
                      placeholder="https://images.unsplash.com/..."
                      className="flex-1 p-2 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
                    />
                    {url && <img src={url} alt="" className="w-8 h-10 object-cover border border-[#E5E5E5]" />}
                    {formState.images.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setFormState({
                            ...formState,
                            images: formState.images.filter((_, i) => i !== idx),
                          })
                        }
                        className="p-2 text-red-600 hover:bg-red-50"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Variants Builder */}
              <div className="pt-3 border-t border-[#E5E5E5] space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-[#111111]">Color & Size Variants</label>
                  <button
                    type="button"
                    onClick={() =>
                      setFormState({
                        ...formState,
                        variants: [
                          ...formState.variants,
                          {
                            color: 'Charcoal',
                            colorHex: '#333333',
                            size: 'L',
                            sku: `${formState.sku}-V${formState.variants.length + 1}`,
                          },
                        ],
                      })
                    }
                    className="text-[11px] font-bold text-[#C5A46D] hover:underline uppercase"
                  >
                    + Add Variant
                  </button>
                </div>

                {formState.variants.map((v, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      value={v.color}
                      onChange={(e) => {
                        const copy = [...formState.variants];
                        copy[idx] = { ...copy[idx], color: e.target.value };
                        setFormState({ ...formState, variants: copy });
                      }}
                      placeholder="Color (e.g. Black)"
                      className="col-span-4 p-2 bg-[#F8F8F8] border border-[#E5E5E5]"
                    />
                    <input
                      type="color"
                      value={v.colorHex}
                      onChange={(e) => {
                        const copy = [...formState.variants];
                        copy[idx] = { ...copy[idx], colorHex: e.target.value };
                        setFormState({ ...formState, variants: copy });
                      }}
                      className="col-span-1 h-8 p-0.5 bg-white border border-[#E5E5E5] w-full"
                    />
                    <input
                      type="text"
                      value={v.size}
                      onChange={(e) => {
                        const copy = [...formState.variants];
                        copy[idx] = { ...copy[idx], size: e.target.value };
                        setFormState({ ...formState, variants: copy });
                      }}
                      placeholder="Size (S/M/L)"
                      className="col-span-2 p-2 bg-[#F8F8F8] border border-[#E5E5E5]"
                    />
                    <input
                      type="text"
                      value={v.sku}
                      onChange={(e) => {
                        const copy = [...formState.variants];
                        copy[idx] = { ...copy[idx], sku: e.target.value };
                        setFormState({ ...formState, variants: copy });
                      }}
                      placeholder="Variant SKU"
                      className="col-span-4 p-2 bg-[#F8F8F8] border border-[#E5E5E5] font-mono"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setFormState({
                          ...formState,
                          variants: formState.variants.filter((_, i) => i !== idx),
                        })
                      }
                      className="col-span-1 p-2 text-red-600 hover:bg-red-50 flex justify-center"
                      disabled={formState.variants.length <= 1}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Initial Branch Stock on Creation */}
              {!editingProduct && (
                <div className="pt-3 border-t border-[#E5E5E5] bg-[#F8F8F8] p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#111111]">
                    <AlertCircle className="w-4 h-4 text-[#C5A46D]" />
                    <span>Initial Boutique Stock Allocation</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <select
                      value={formState.initialBranchId}
                      onChange={(e) => setFormState({ ...formState, initialBranchId: e.target.value })}
                      disabled={user?.role === 'branch_admin'}
                      className="p-2 bg-white border border-[#E5E5E5]"
                    >
                      {branches.map((b) => (
                        <option key={b._id} value={b._id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="0"
                      value={formState.initialStockQty}
                      onChange={(e) => setFormState({ ...formState, initialStockQty: e.target.value })}
                      placeholder="Initial Qty per Variant"
                      className="p-2 bg-white border border-[#E5E5E5]"
                    />
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-[#E5E5E5] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 border border-[#E5E5E5] text-[#111111] font-semibold uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 bg-[#111111] hover:bg-black text-white font-semibold uppercase tracking-wider flex items-center gap-2 disabled:opacity-50"
                >
                  {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C5A46D]" />}
                  <span>{editingProduct ? 'Save Changes' : 'Create Product'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
