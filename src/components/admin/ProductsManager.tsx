import React, { useState } from 'react';
import { Plus, Trash2, Edit2, Check, X, ShoppingBag, ExternalLink } from 'lucide-react';
import { Product } from '../../types';
import { saveProduct, deleteProduct } from '../../services/db';

interface ProductsManagerProps {
  products: Product[];
  onRefresh: () => Promise<void>;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}

export const ProductsManager: React.FC<ProductsManagerProps> = ({
  products,
  onRefresh,
  onError,
  onSuccess,
}) => {
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newDetailText, setNewDetailText] = useState('');

  const handleCreateNew = () => {
    setIsNew(true);
    setEditingProduct({
      id: `prod-${Date.now()}`,
      name: '',
      subtitle: 'EDITORIAL DOSSIER',
      price: 27,
      priceFormatted: '$27 / £21',
      type: 'paid',
      description: '',
      details: ['Instant PDF Download', 'Mobile & Desktop Optimized'],
      url: 'https://vannyirung.gumroad.com/l/theoxbloodcode',
      badge: 'CORE DOSSIER · DIGITAL EDITION',
      image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
      active: true,
      order: products.length + 1,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !editingProduct.name.trim()) return;

    setSaving(true);
    try {
      await saveProduct(editingProduct);
      await onRefresh();
      onSuccess(`Product "${editingProduct.name}" saved to Firestore.`);
      setEditingProduct(null);
      setIsNew(false);
    } catch (err: any) {
      onError(err.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (prod: Product) => {
    if (!window.confirm(`Are you sure you want to delete product "${prod.name}" from Firestore?`)) return;
    try {
      await deleteProduct(prod.id);
      await onRefresh();
      onSuccess(`Product "${prod.name}" deleted.`);
    } catch (err: any) {
      onError(err.message || 'Failed to delete product');
    }
  };

  const addDetailBullet = () => {
    if (!newDetailText.trim() || !editingProduct) return;
    setEditingProduct({
      ...editingProduct,
      details: [...(editingProduct.details || []), newDetailText.trim()],
    });
    setNewDetailText('');
  };

  const removeDetailBullet = (index: number) => {
    if (!editingProduct) return;
    const updated = [...(editingProduct.details || [])];
    updated.splice(index, 1);
    setEditingProduct({
      ...editingProduct,
      details: updated,
    });
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl text-[#F5F5F0] uppercase tracking-wider flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#D4AF37]" />
            <span>COMMERCE & VERIFIED DOSSIERS</span>
          </h2>
          <p className="font-mono text-xs text-[#9A9A9A] mt-1">
            Manage digital products, pricing tiers, Gumroad checkout targets, and feature bullets.
          </p>
        </div>

        <button
          onClick={handleCreateNew}
          className="px-4 py-2 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] text-xs font-mono uppercase flex items-center gap-2 border border-[#5C0A0A] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>NEW PRODUCT</span>
        </button>
      </div>

      {/* Edit / Create Form */}
      {editingProduct && (
        <form onSubmit={handleSave} className="p-6 bg-[#1A1A1A] border border-[#5C0A0A] space-y-4">
          <div className="flex items-center justify-between border-b border-[#0A0A0A] pb-3">
            <span className="font-mono text-xs text-[#D4AF37] uppercase font-bold">
              {isNew ? 'Create New Product' : `Edit Product: ${editingProduct.name}`}
            </span>
            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                setIsNew(false);
              }}
              className="text-[#9A9A9A] hover:text-[#F5F5F0]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">Product Name</label>
              <input
                type="text"
                value={editingProduct.name}
                onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                required
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] font-display uppercase tracking-wider"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">Badge Tagline</label>
              <input
                type="text"
                value={editingProduct.badge || ''}
                onChange={(e) => setEditingProduct({ ...editingProduct, badge: e.target.value })}
                placeholder="CORE DOSSIER · DIGITAL EDITION"
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] font-mono"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">
                Display Price (e.g. $27 / £21 or FREE)
              </label>
              <input
                type="text"
                value={editingProduct.priceFormatted}
                onChange={(e) => setEditingProduct({ ...editingProduct, priceFormatted: e.target.value })}
                required
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] font-mono"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">Product Type</label>
              <select
                value={editingProduct.type}
                onChange={(e) =>
                  setEditingProduct({ ...editingProduct, type: e.target.value as 'paid' | 'free' })
                }
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
              >
                <option value="paid">Paid Product ($27)</option>
                <option value="free">Free Lead Magnet</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">
                Verified Checkout / Target URL
              </label>
              <input
                type="url"
                value={editingProduct.url}
                onChange={(e) => setEditingProduct({ ...editingProduct, url: e.target.value })}
                required
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] font-mono text-[#D4AF37]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">Description</label>
              <textarea
                value={editingProduct.description}
                onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                rows={3}
                required
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
              />
            </div>

            {/* Feature Bullets Editor */}
            <div className="sm:col-span-2 space-y-2">
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase">
                Included Features / Matrix Bullets
              </label>

              <div className="space-y-1.5">
                {editingProduct.details?.map((detail, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-[#0A0A0A] p-2 border border-[#1A1A1A]">
                    <span className="text-[#D4AF37] text-xs">◆</span>
                    <span className="text-xs text-[#F5F5F0] flex-1">{detail}</span>
                    <button
                      type="button"
                      onClick={() => removeDetailBullet(idx)}
                      className="text-[#9A9A9A] hover:text-[#5C0A0A] text-xs"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Add feature bullet (e.g. 21 Day-to-Black-Tie Formula Charts)..."
                  value={newDetailText}
                  onChange={(e) => setNewDetailText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addDetailBullet();
                    }
                  }}
                  className="flex-1 bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-1.5 text-xs text-[#F5F5F0]"
                />
                <button
                  type="button"
                  onClick={addDetailBullet}
                  className="px-3 py-1.5 bg-[#1A1A1A] border border-[#3D0707] text-[#D4AF37] text-xs font-mono uppercase"
                >
                  Add Bullet
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#0A0A0A]">
            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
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
              <span>{saving ? 'Saving...' : 'Save Product to Firestore'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Products Grid */}
      <div className="space-y-4">
        {products.map((prod) => (
          <div
            key={prod.id}
            className="p-6 bg-[#1A1A1A] border border-[#3D0707] space-y-4 hover:border-[#5C0A0A] transition-colors"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="font-mono text-[10px] text-[#D4AF37] uppercase tracking-widest px-2 py-0.5 bg-[#0A0A0A] border border-[#3D0707] inline-block mb-1">
                  {prod.badge || 'EDITORIAL DOSSIER'}
                </span>
                <h3 className="font-display text-xl text-[#F5F5F0] uppercase tracking-wider">
                  {prod.name}
                </h3>
              </div>

              <div className="flex items-center gap-4">
                <div className="font-display text-2xl font-bold text-[#D4AF37]">
                  {prod.priceFormatted}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setIsNew(false);
                      setEditingProduct(prod);
                    }}
                    className="p-2 text-[#9A9A9A] hover:text-[#D4AF37] bg-[#0A0A0A] border border-[#1A1A1A] cursor-pointer"
                    title="Edit Product"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(prod)}
                    className="p-2 text-[#9A9A9A] hover:text-[#5C0A0A] bg-[#0A0A0A] border border-[#1A1A1A] cursor-pointer"
                    title="Delete Product"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <p className="font-body text-xs text-[#9A9A9A]">{prod.description}</p>

            {prod.details && prod.details.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-[#0A0A0A]">
                {prod.details.map((d, i) => (
                  <div key={i} className="flex items-center gap-2 text-[11px] text-[#9A9A9A]">
                    <span className="text-[#D4AF37]">◆</span>
                    <span>{d}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="p-3 bg-[#0A0A0A] border border-[#1A1A1A] text-xs font-mono flex items-center justify-between">
              <div className="truncate mr-4">
                <span className="text-[#9A9A9A] uppercase text-[10px] mr-2">Target URL:</span>
                <span className="text-[#D4AF37]">{prod.url}</span>
              </div>
              <a
                href={prod.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#9A9A9A] hover:text-[#F5F5F0] flex items-center gap-1 flex-shrink-0"
              >
                <span>Visit</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
