import React, { useState } from 'react';
import { Plus, Trash2, Edit2, Check, X, Link as LinkIcon, ExternalLink, Search } from 'lucide-react';
import { AffiliateLink, MarketType } from '../../types';
import { saveAffiliateLink, deleteAffiliateLink } from '../../services/db';

interface AffiliatesManagerProps {
  affiliateLinks: AffiliateLink[];
  onRefresh: () => Promise<void>;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}

export const AffiliatesManager: React.FC<AffiliatesManagerProps> = ({
  affiliateLinks,
  onRefresh,
  onError,
  onSuccess,
}) => {
  const [search, setSearch] = useState('');
  const [selectedMarket, setSelectedMarket] = useState<string>('ALL');
  const [editingLink, setEditingLink] = useState<AffiliateLink | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);

  const filteredLinks = affiliateLinks.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());
    const matchesMarket = selectedMarket === 'ALL' || item.market === selectedMarket || item.market === 'Both';
    return matchesSearch && matchesMarket;
  });

  const handleCreateNew = () => {
    setIsNew(true);
    setEditingLink({
      id: `aff-${Date.now()}`,
      title: '',
      description: '',
      category: 'FASHION',
      url: 'https://www.amazon.com/shop/theoxbloodedit',
      imageUrl: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=800&q=80',
      priceEstimate: '$120 / £95',
      market: 'Both',
      featured: false,
      disclosure: 'Editorial curation. As an associate, we may earn from qualifying purchases.',
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLink || !editingLink.title.trim() || !editingLink.url.trim()) return;

    setSaving(true);
    try {
      await saveAffiliateLink(editingLink);
      await onRefresh();
      onSuccess(`Affiliate link "${editingLink.title}" saved to Firestore.`);
      setEditingLink(null);
      setIsNew(false);
    } catch (err: any) {
      onError(err.message || 'Failed to save affiliate link');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (link: AffiliateLink) => {
    if (!window.confirm(`Are you sure you want to delete affiliate link "${link.title}"?`)) return;
    try {
      await deleteAffiliateLink(link.id);
      await onRefresh();
      onSuccess(`Affiliate link "${link.title}" deleted.`);
    } catch (err: any) {
      onError(err.message || 'Failed to delete affiliate link');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl text-[#F5F5F0] uppercase tracking-wider flex items-center gap-2">
            <LinkIcon className="w-5 h-5 text-[#D4AF37]" />
            <span>AFFILIATE CURATION ARCHIVE</span>
          </h2>
          <p className="font-mono text-xs text-[#9A9A9A] mt-1">
            Curated wardrobe essentials with US/UK dual currency formatting and FTC disclosure.
          </p>
        </div>

        <button
          onClick={handleCreateNew}
          className="px-4 py-2 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] text-xs font-mono uppercase flex items-center gap-2 border border-[#5C0A0A] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>NEW AFFILIATE LINK</span>
        </button>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-3 text-[#9A9A9A]" />
          <input
            type="text"
            placeholder="Search affiliate recommendations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#1A1A1A] border border-[#1A1A1A] pl-9 pr-4 py-2 text-xs text-[#F5F5F0]"
          />
        </div>

        <div className="flex items-center gap-2">
          {['ALL', 'US', 'UK', 'Both'].map((m) => (
            <button
              key={m}
              onClick={() => setSelectedMarket(m)}
              className={`px-3 py-1.5 text-xs font-mono uppercase border cursor-pointer ${
                selectedMarket === m
                  ? 'bg-[#5C0A0A] border-[#5C0A0A] text-[#F5F5F0]'
                  : 'bg-[#1A1A1A] border-[#1A1A1A] text-[#9A9A9A]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Edit / Create Form */}
      {editingLink && (
        <form onSubmit={handleSave} className="p-6 bg-[#1A1A1A] border border-[#5C0A0A] space-y-4">
          <div className="flex items-center justify-between border-b border-[#0A0A0A] pb-3">
            <span className="font-mono text-xs text-[#D4AF37] uppercase font-bold">
              {isNew ? 'Create New Affiliate Recommendation' : `Edit Link: ${editingLink.title}`}
            </span>
            <button
              type="button"
              onClick={() => {
                setEditingLink(null);
                setIsNew(false);
              }}
              className="text-[#9A9A9A] hover:text-[#F5F5F0]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">Item Title</label>
              <input
                type="text"
                value={editingLink.title}
                onChange={(e) => setEditingLink({ ...editingLink, title: e.target.value })}
                required
                placeholder="100% Mulberry Silk Maxi Slip Dress"
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">Price Estimate</label>
              <input
                type="text"
                value={editingLink.priceEstimate || ''}
                onChange={(e) => setEditingLink({ ...editingLink, priceEstimate: e.target.value })}
                placeholder="$128 / £98"
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] font-mono"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">
                Verified Affiliate Target URL
              </label>
              <input
                type="url"
                value={editingLink.url}
                onChange={(e) => setEditingLink({ ...editingLink, url: e.target.value })}
                required
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] font-mono text-[#D4AF37]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">Category</label>
              <select
                value={editingLink.category}
                onChange={(e) => setEditingLink({ ...editingLink, category: e.target.value })}
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
              >
                <option value="FASHION">FASHION</option>
                <option value="BEAUTY">BEAUTY</option>
                <option value="INTERIORS">INTERIORS</option>
                <option value="THRIFT">THRIFT</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">Market Target</label>
              <select
                value={editingLink.market || 'Both'}
                onChange={(e) =>
                  setEditingLink({ ...editingLink, market: e.target.value as MarketType })
                }
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
              >
                <option value="Both">Both (US & UK)</option>
                <option value="US">US Exclusively</option>
                <option value="UK">UK Exclusively</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">Image URL</label>
              <input
                type="url"
                value={editingLink.imageUrl}
                onChange={(e) => setEditingLink({ ...editingLink, imageUrl: e.target.value })}
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">
                Editorial Commentary / Description
              </label>
              <textarea
                value={editingLink.description}
                onChange={(e) => setEditingLink({ ...editingLink, description: e.target.value })}
                rows={2}
                required
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#0A0A0A]">
            <button
              type="button"
              onClick={() => {
                setEditingLink(null);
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
              <span>{saving ? 'Saving...' : 'Save Affiliate Link'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Affiliate Table */}
      <div className="bg-[#1A1A1A] border border-[#1A1A1A] overflow-x-auto">
        <table className="w-full text-left text-xs font-mono">
          <thead className="bg-[#0A0A0A] text-[#9A9A9A] uppercase border-b border-[#1A1A1A]">
            <tr>
              <th className="p-3">Title & Details</th>
              <th className="p-3">Category</th>
              <th className="p-3">Market</th>
              <th className="p-3">Price</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0A0A0A]">
            {filteredLinks.map((link) => (
              <tr key={link.id} className="hover:bg-[#0A0A0A]/50">
                <td className="p-3 font-medium text-[#F5F5F0]">
                  <div className="font-display text-sm uppercase text-[#F5F5F0]">{link.title}</div>
                  <div className="font-body text-[11px] text-[#9A9A9A] line-clamp-1">{link.description}</div>
                </td>
                <td className="p-3 text-[#D4AF37]">{link.category}</td>
                <td className="p-3 text-[#9A9A9A]">{link.market || 'Both'}</td>
                <td className="p-3 text-[#D4AF37]">{link.priceEstimate || '—'}</td>
                <td className="p-3 text-right space-x-2">
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 text-[#9A9A9A] hover:text-[#D4AF37] inline-block"
                    title="Open Link"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    onClick={() => {
                      setIsNew(false);
                      setEditingLink(link);
                    }}
                    className="p-1.5 text-[#9A9A9A] hover:text-[#D4AF37] cursor-pointer"
                    title="Edit Link"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(link)}
                    className="p-1.5 text-[#9A9A9A] hover:text-[#5C0A0A] cursor-pointer"
                    title="Delete Link"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
