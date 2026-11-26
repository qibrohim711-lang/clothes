import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2, Power, X, Loader2, Tags } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { categoriesAPI } from '../../services/api';
import { Category } from '../../types';

export const AdminCategoriesPage: React.FC = () => {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [formState, setFormState] = useState({
    name: '',
    slug: '',
    image: '',
    isActive: true,
  });

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const list = await categoriesAPI.getAll(true);
      setCategories(list);
    } catch {
      showToast({ type: 'error', title: 'Error', message: 'Failed to load categories.' });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const openCreateModal = () => {
    setEditingCategory(null);
    setFormState({
      name: '',
      slug: '',
      image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (cat: Category) => {
    setEditingCategory(cat);
    setFormState({
      name: cat.name,
      slug: cat.slug,
      image: cat.image,
      isActive: cat.isActive,
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (editingCategory) {
        await categoriesAPI.update(editingCategory._id, formState);
        showToast({ type: 'success', title: 'Updated', message: `Category "${formState.name}" saved.` });
      } else {
        await categoriesAPI.create({
          name: formState.name.trim(),
          slug: formState.slug.trim() || undefined,
          image: formState.image.trim(),
        });
        showToast({ type: 'success', title: 'Created', message: `Category "${formState.name}" added.` });
      }
      setIsModalOpen(false);
      await loadCategories();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message || 'Save failed.';
      showToast({ type: 'error', title: 'Error', message: msg });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = async (cat: Category) => {
    try {
      await categoriesAPI.update(cat._id, { isActive: !cat.isActive });
      showToast({
        type: 'success',
        title: cat.isActive ? 'Deactivated' : 'Activated',
        message: cat.name,
      });
      await loadCategories();
    } catch {
      showToast({ type: 'error', title: 'Failed', message: 'Could not update category status.' });
    }
  };

  const handleDelete = async (cat: Category) => {
    if (!window.confirm(`Deactivate category "${cat.name}"?`)) return;
    try {
      await categoriesAPI.delete(cat._id);
      showToast({ type: 'info', title: 'Category Deactivated', message: cat.name });
      await loadCategories();
    } catch {
      showToast({ type: 'error', title: 'Failed', message: 'Could not remove category.' });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block mb-1">
            Taxonomy Architecture
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#111111]">
            Categories ({categories.length})
          </h1>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#111111] hover:bg-black text-white text-xs font-semibold uppercase tracking-wider transition-colors self-start"
        >
          <Plus className="w-4 h-4 text-[#C5A46D]" />
          <span>New Category</span>
        </button>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center bg-white border border-[#E5E5E5]">
          <Loader2 className="w-7 h-7 animate-spin text-[#C5A46D]" />
        </div>
      ) : categories.length === 0 ? (
        <div className="py-16 text-center bg-white border border-[#E5E5E5] text-xs text-[#767676]">
          <Tags className="w-10 h-10 mx-auto mb-2 text-[#E5E5E5]" />
          <p>No categories found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className={`bg-white border border-[#E5E5E5] shadow-2xs overflow-hidden flex flex-col justify-between ${
                !cat.isActive ? 'opacity-65' : ''
              }`}
            >
              <div>
                <div className="h-40 bg-stone-100 relative overflow-hidden">
                  <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                  <span
                    className={`absolute top-2.5 right-2.5 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      cat.isActive ? 'bg-[#111111] text-[#C5A46D]' : 'bg-neutral-200 text-neutral-700'
                    }`}
                  >
                    {cat.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-serif text-lg font-bold text-[#111111]">{cat.name}</h3>
                  <p className="text-[11px] font-mono text-[#767676]">/{cat.slug}</p>
                  <p className="text-xs font-semibold text-[#C5A46D] mt-2">
                    {cat.productCount ?? 0} Active Pieces
                  </p>
                </div>
              </div>

              <div className="px-4 py-3 border-t border-[#F0F0F0] bg-[#FAFAFA] flex items-center justify-between text-xs">
                <button
                  onClick={() => handleToggleActive(cat)}
                  className="inline-flex items-center gap-1 font-semibold text-[#333333] hover:text-[#111111]"
                >
                  <Power className="w-3.5 h-3.5 text-[#C5A46D]" />
                  <span>{cat.isActive ? 'Disable' : 'Enable'}</span>
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => openEditModal(cat)}
                    className="p-1.5 border border-[#E5E5E5] bg-white hover:border-[#111111]"
                    title="Edit"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(cat)}
                    className="p-1.5 border border-red-200 bg-white text-red-600 hover:bg-red-50"
                    title="Deactivate"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#111111]/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full border border-[#E5E5E5] shadow-2xl">
            <div className="px-6 py-4 border-b border-[#E5E5E5] flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold text-[#111111]">
                {editingCategory ? 'Edit Category' : 'Create Category'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-[#767676] hover:text-[#111111]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#111111] mb-1">Category Name *</label>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] focus:border-[#111111] outline-hidden"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#111111] mb-1">Slug (Optional auto-fill)</label>
                <input
                  type="text"
                  value={formState.slug}
                  onChange={(e) => setFormState({ ...formState, slug: e.target.value })}
                  placeholder="e.g. evening-wear"
                  className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] focus:border-[#111111] outline-hidden font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#111111] mb-1">Cover Image URL *</label>
                <input
                  type="url"
                  required
                  value={formState.image}
                  onChange={(e) => setFormState({ ...formState, image: e.target.value })}
                  className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] focus:border-[#111111] outline-hidden"
                />
                {formState.image && (
                  <img
                    src={formState.image}
                    alt="Preview"
                    className="mt-2 w-full h-32 object-cover border border-[#E5E5E5]"
                  />
                )}
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-[#E5E5E5] font-semibold uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 bg-[#111111] text-white font-semibold uppercase tracking-wider flex items-center gap-2 disabled:opacity-50"
                >
                  {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C5A46D]" />}
                  <span>Save Category</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
