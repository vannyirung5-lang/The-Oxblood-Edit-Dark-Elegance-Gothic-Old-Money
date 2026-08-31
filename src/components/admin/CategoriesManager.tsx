import React, { useState } from 'react';
import { Plus, Trash2, Edit2, Check, X, Layers } from 'lucide-react';
import { Category } from '../../types';
import { saveCategory, deleteCategory } from '../../services/db';

interface CategoriesManagerProps {
  categories: Category[];
  onRefresh: () => Promise<void>;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}

export const CategoriesManager: React.FC<CategoriesManagerProps> = ({
  categories,
  onRefresh,
  onError,
  onSuccess,
}) => {
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleCreateNew = () => {
    setIsNew(true);
    setEditingCategory({
      id: `cat-${Date.now()}`,
      name: '',
      slug: '',
      description: '',
      coverImage: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=80',
      order: categories.length + 1,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory || !editingCategory.name.trim()) return;

    setSaving(true);
    try {
      const slug = editingCategory.slug || editingCategory.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const catToSave: Category = {
        ...editingCategory,
        name: editingCategory.name.toUpperCase(),
        slug,
      };
      await saveCategory(catToSave);
      await onRefresh();
      onSuccess(`Category "${catToSave.name}" saved to Firestore.`);
      setEditingCategory(null);
      setIsNew(false);
    } catch (err: any) {
      onError(err.message || 'Failed to save category');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat: Category) => {
    if (!window.confirm(`Are you sure you want to delete category "${cat.name}"?`)) return;
    try {
      await deleteCategory(cat.id);
      await onRefresh();
      onSuccess(`Category "${cat.name}" deleted from Firestore.`);
    } catch (err: any) {
      onError(err.message || 'Failed to delete category');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl text-[#F5F5F0] uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#D4AF37]" />
            <span>EDITORIAL CATEGORIES</span>
          </h2>
          <p className="font-mono text-xs text-[#9A9A9A] mt-1">
            Core pillars of dark elegance. Manage titles, slugs, and cover imagery.
          </p>
        </div>

        <button
          onClick={handleCreateNew}
          className="px-4 py-2 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] text-xs font-mono uppercase flex items-center gap-2 border border-[#5C0A0A] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>NEW CATEGORY</span>
        </button>
      </div>

      {/* Edit / Create Form */}
      {editingCategory && (
        <form onSubmit={handleSave} className="p-6 bg-[#1A1A1A] border border-[#5C0A0A] space-y-4">
          <div className="flex items-center justify-between border-b border-[#0A0A0A] pb-3">
            <span className="font-mono text-xs text-[#D4AF37] uppercase font-bold">
              {isNew ? 'Create New Category' : `Edit Category: ${editingCategory.name}`}
            </span>
            <button
              type="button"
              onClick={() => {
                setEditingCategory(null);
                setIsNew(false);
              }}
              className="text-[#9A9A9A] hover:text-[#F5F5F0]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">
                Category Name (e.g. FASHION)
              </label>
              <input
                type="text"
                value={editingCategory.name}
                onChange={(e) =>
                  setEditingCategory({
                    ...editingCategory,
                    name: e.target.value,
                    slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                  })
                }
                required
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] uppercase tracking-wider font-display"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">URL Slug</label>
              <input
                type="text"
                value={editingCategory.slug}
                onChange={(e) => setEditingCategory({ ...editingCategory, slug: e.target.value })}
                required
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] font-mono"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">
                Editorial Description
              </label>
              <textarea
                value={editingCategory.description}
                onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
                rows={2}
                required
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">Cover Image URL</label>
              <input
                type="url"
                value={editingCategory.coverImage}
                onChange={(e) => setEditingCategory({ ...editingCategory, coverImage: e.target.value })}
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">Sort Order</label>
              <input
                type="number"
                value={editingCategory.order}
                onChange={(e) =>
                  setEditingCategory({ ...editingCategory, order: parseInt(e.target.value, 10) || 1 })
                }
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#0A0A0A]">
            <button
              type="button"
              onClick={() => {
                setEditingCategory(null);
                setIsNew(false);
              }}
              className="px-4 py-2 bg-[#0A0A0A] text-xs font-mono uppercase text-[#9A9A9A]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] text-xs font-mono uppercase border border-[#5C0A0A] flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Category'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {categories.map((cat) => (
          <div key={cat.id} className="p-5 bg-[#1A1A1A] border border-[#1A1A1A] space-y-3 group hover:border-[#3D0707]">
            <div className="flex items-start justify-between">
              <div>
                <span className="font-display text-base text-[#F5F5F0] tracking-wider uppercase">
                  {cat.name}
                </span>
                <div className="text-[10px] font-mono text-[#9A9A9A]">/{cat.slug}</div>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] text-[#D4AF37] px-2 py-0.5 bg-[#0A0A0A] border border-[#1A1A1A]">
                  Order #{cat.order}
                </span>
                <button
                  onClick={() => {
                    setIsNew(false);
                    setEditingCategory(cat);
                  }}
                  className="p-1.5 text-[#9A9A9A] hover:text-[#D4AF37] cursor-pointer"
                  title="Edit Category"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(cat)}
                  className="p-1.5 text-[#9A9A9A] hover:text-[#5C0A0A] cursor-pointer"
                  title="Delete Category"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <p className="font-body text-xs text-[#9A9A9A] line-clamp-2">{cat.description}</p>

            {cat.coverImage && (
              <div className="h-20 overflow-hidden bg-[#0A0A0A] border border-[#0A0A0A]">
                <img
                  src={cat.coverImage}
                  alt={cat.name}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover opacity-70"
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
