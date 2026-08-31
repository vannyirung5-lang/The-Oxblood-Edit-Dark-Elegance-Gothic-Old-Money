import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  FileText,
  Search,
  Eye,
  EyeOff,
  Sparkles,
  ExternalLink,
  Tag as TagIcon,
  Image as ImageIcon,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Article, Category, Tag, MediaItem, MarketType } from '../../types';
import { saveArticle, deleteArticle } from '../../services/db';

interface ArticlesManagerProps {
  articles: Article[];
  categories: Category[];
  tags: Tag[];
  media: MediaItem[];
  onRefresh: () => Promise<void>;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}

export const ArticlesManager: React.FC<ArticlesManagerProps> = ({
  articles,
  categories,
  tags,
  media,
  onRefresh,
  onError,
  onSuccess,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);

  const filteredArticles = articles.filter((art) => {
    const matchesSearch =
      art.title.toLowerCase().includes(search.toLowerCase()) ||
      art.excerpt.toLowerCase().includes(search.toLowerCase()) ||
      art.slug.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || art.category === selectedCategory;
    const matchesStatus = selectedStatus === 'ALL' || art.status === selectedStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleCreateNew = () => {
    setIsNew(true);
    setShowPreview(false);
    const newArt: Article = {
      id: `article-${Date.now()}`,
      title: '',
      slug: '',
      excerpt: '',
      body: `### The Principle of Elimination\n\nA wardrobe is not built by accumulation. It is revealed by ruthless elimination.\n\n### The Foundational Silhouette\n\n1. **The Bias Silk Slip Dress**: 100% heavy mulberry silk.\n2. **The Chantilly Lace Layer**: Semi-sheer, high-neck.\n3. **The Tailored Velvet Blazer**: Sharp shoulders in raven black.\n\nKeep the palette dark. Keep one secret.`,
      heroImage: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=80',
      category: categories[0]?.name || 'FASHION',
      tags: ['Dark Elegance', 'Capsule Wardrobe'],
      market: 'Both',
      status: 'draft',
      featured: false,
      publishDate: new Date().toISOString(),
      author: 'The Oxblood Edit',
      readTime: '4 min read',
      seoTitle: '',
      metaDescription: '',
      altText: 'Dark romantic aesthetic in chiaroscuro lighting',
    };
    setEditingArticle(newArt);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle || !editingArticle.title.trim()) return;

    setSaving(true);
    try {
      const slug =
        editingArticle.slug ||
        editingArticle.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');

      const words = editingArticle.body.split(/\s+/).length;
      const readMinutes = Math.max(1, Math.ceil(words / 200));

      const articleToSave: Article = {
        ...editingArticle,
        slug,
        readTime: `${readMinutes} min read`,
        seoTitle: editingArticle.seoTitle || `${editingArticle.title} | The Oxblood Edit`,
        metaDescription: editingArticle.metaDescription || editingArticle.excerpt,
      };

      await saveArticle(articleToSave);
      await onRefresh();
      onSuccess(`Article "${articleToSave.title}" saved to Firestore.`);
      setEditingArticle(null);
      setIsNew(false);
    } catch (err: any) {
      onError(err.message || 'Failed to save article');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (art: Article) => {
    if (!window.confirm(`Are you sure you want to permanently delete "${art.title}" from Firestore?`)) return;
    try {
      await deleteArticle(art.id);
      await onRefresh();
      onSuccess(`Article "${art.title}" deleted.`);
    } catch (err: any) {
      onError(err.message || 'Failed to delete article');
    }
  };

  const handleToggleStatus = async (art: Article) => {
    const nextStatus = art.status === 'published' ? 'draft' : 'published';
    try {
      await saveArticle({ ...art, status: nextStatus });
      await onRefresh();
      onSuccess(`Article "${art.title}" status changed to ${nextStatus.toUpperCase()}.`);
    } catch (err: any) {
      onError(err.message || 'Failed to update article status');
    }
  };

  const handleToggleTag = (tagName: string) => {
    if (!editingArticle) return;
    const currentTags = editingArticle.tags || [];
    if (currentTags.includes(tagName)) {
      setEditingArticle({
        ...editingArticle,
        tags: currentTags.filter((t) => t !== tagName),
      });
    } else {
      setEditingArticle({
        ...editingArticle,
        tags: [...currentTags, tagName],
      });
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Editor Modal / View */}
      {editingArticle ? (
        <form onSubmit={handleSave} className="p-4 sm:p-6 bg-[#1A1A1A] border border-[#5C0A0A] space-y-6">
          <div className="flex items-center justify-between border-b border-[#0A0A0A] pb-4">
            <div>
              <span className="font-mono text-xs text-[#D4AF37] uppercase font-bold">
                {isNew ? 'New Editorial Dispatch' : `Editing: ${editingArticle.title}`}
              </span>
              <div className="font-mono text-[10px] text-[#9A9A9A] mt-0.5">
                Saved directly to Firestore. Real-time markdown formatting supported.
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPreview(!showPreview)}
                className={`min-h-[36px] px-3 py-1.5 text-xs font-mono uppercase border cursor-pointer flex items-center gap-1.5 ${
                  showPreview
                    ? 'bg-[#5C0A0A] border-[#5C0A0A] text-[#F5F5F0]'
                    : 'bg-[#0A0A0A] border-[#1A1A1A] text-[#9A9A9A]'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{showPreview ? 'Show Editor' : 'Preview'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setEditingArticle(null);
                  setIsNew(false);
                }}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center p-1.5 text-[#9A9A9A] hover:text-[#F5F5F0] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Main Content */}
            <div className="lg:col-span-2 space-y-4">
              <div>
                <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">Headline</label>
                <input
                  type="text"
                  value={editingArticle.title}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      title: e.target.value,
                      slug: isNew
                        ? e.target.value
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, '-')
                            .replace(/^-|-$/g, '')
                        : editingArticle.slug,
                    })
                  }
                  required
                  placeholder="The Twelve-Piece Nocturnal Capsule: Architecture of a Signature"
                  className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-base text-[#F5F5F0] font-display uppercase tracking-wider"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">URL Slug</label>
                <input
                  type="text"
                  value={editingArticle.slug}
                  onChange={(e) => setEditingArticle({ ...editingArticle, slug: e.target.value })}
                  required
                  className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">
                  Nocturnal Excerpt (Deck Lead)
                </label>
                <textarea
                  value={editingArticle.excerpt}
                  onChange={(e) => setEditingArticle({ ...editingArticle, excerpt: e.target.value })}
                  rows={2}
                  required
                  className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
                />
              </div>

              {/* Body Editor or Live Markdown Preview */}
              <div>
                <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">
                  Article Body (Markdown)
                </label>
                {showPreview ? (
                  <div className="w-full min-h-[350px] bg-[#0A0A0A] border border-[#1A1A1A] p-6 text-xs text-[#F5F5F0] overflow-y-auto max-h-[500px] prose prose-invert">
                    <ReactMarkdown>{editingArticle.body}</ReactMarkdown>
                  </div>
                ) : (
                  <textarea
                    value={editingArticle.body}
                    onChange={(e) => setEditingArticle({ ...editingArticle, body: e.target.value })}
                    rows={14}
                    required
                    className="w-full bg-[#0A0A0A] border border-[#1A1A1A] p-3 text-xs text-[#F5F5F0] font-mono"
                  />
                )}
              </div>
            </div>

            {/* Right 1 Col: Metadata & Controls */}
            <div className="space-y-4">
              <div className="p-4 bg-[#0A0A0A] border border-[#1A1A1A] space-y-3">
                <div className="font-mono text-xs text-[#D4AF37] uppercase font-bold">Publishing Controls</div>

                <div>
                  <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">Status</label>
                  <select
                    value={editingArticle.status}
                    onChange={(e) =>
                      setEditingArticle({
                        ...editingArticle,
                        status: e.target.value as 'published' | 'draft',
                      })
                    }
                    className="w-full bg-[#1A1A1A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
                  >
                    <option value="published">Published (Live to World)</option>
                    <option value="draft">Draft (Private Editorial)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">Category</label>
                  <select
                    value={editingArticle.category}
                    onChange={(e) => setEditingArticle({ ...editingArticle, category: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">Market Localization</label>
                  <select
                    value={editingArticle.market}
                    onChange={(e) =>
                      setEditingArticle({ ...editingArticle, market: e.target.value as MarketType })
                    }
                    className="w-full bg-[#1A1A1A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
                  >
                    <option value="Both">Both (US & UK)</option>
                    <option value="US">US Exclusively</option>
                    <option value="UK">UK Exclusively</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="featured-check"
                    checked={editingArticle.featured || false}
                    onChange={(e) => setEditingArticle({ ...editingArticle, featured: e.target.checked })}
                    className="rounded border-[#1A1A1A] text-[#5C0A0A] focus:ring-0"
                  />
                  <label htmlFor="featured-check" className="text-xs text-[#F5F5F0] font-mono uppercase">
                    Featured Lead Story
                  </label>
                </div>
              </div>

              {/* Imagery Section */}
              <div className="p-4 bg-[#0A0A0A] border border-[#1A1A1A] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#D4AF37] uppercase font-bold">Hero Imagery</span>
                  <button
                    type="button"
                    onClick={() => setMediaPickerOpen(!mediaPickerOpen)}
                    className="text-[10px] font-mono text-[#D4AF37] hover:underline"
                  >
                    {mediaPickerOpen ? 'Close Media Picker' : 'Pick from Media Archive'}
                  </button>
                </div>

                {mediaPickerOpen && (
                  <div className="grid grid-cols-3 gap-2 max-h-40 overflow-y-auto p-2 bg-[#1A1A1A] border border-[#1A1A1A]">
                    {media.map((m) => (
                      <div
                        key={m.id}
                        onClick={() => {
                          setEditingArticle({
                            ...editingArticle,
                            heroImage: m.url,
                            altText: m.altText || editingArticle.altText,
                          });
                          setMediaPickerOpen(false);
                        }}
                        className="cursor-pointer hover:border-[#D4AF37] border border-transparent"
                      >
                        <img
                          src={m.url}
                          alt={m.title}
                          loading="lazy"
                          decoding="async"
                          className="h-12 w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">Image URL</label>
                  <input
                    type="url"
                    value={editingArticle.heroImage}
                    onChange={(e) => setEditingArticle({ ...editingArticle, heroImage: e.target.value })}
                    required
                    className="w-full bg-[#1A1A1A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">Alt Text</label>
                  <input
                    type="text"
                    value={editingArticle.altText || ''}
                    onChange={(e) => setEditingArticle({ ...editingArticle, altText: e.target.value })}
                    placeholder="Dark romantic attire in side lighting"
                    className="w-full bg-[#1A1A1A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
                  />
                </div>

                {editingArticle.heroImage && (
                  <div className="h-28 overflow-hidden bg-[#1A1A1A] border border-[#1A1A1A]">
                    <img
                      src={editingArticle.heroImage}
                      alt="Hero"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              {/* Tags Selector */}
              <div className="p-4 bg-[#0A0A0A] border border-[#1A1A1A] space-y-2">
                <span className="font-mono text-xs text-[#D4AF37] uppercase font-bold">Thematic Tags</span>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {tags.map((tag) => {
                    const isSelected = editingArticle.tags?.includes(tag.name);
                    return (
                      <button
                        type="button"
                        key={tag.id}
                        onClick={() => handleToggleTag(tag.name)}
                        className={`px-2 py-1 text-[10px] font-mono border cursor-pointer ${
                          isSelected
                            ? 'bg-[#5C0A0A] border-[#5C0A0A] text-[#F5F5F0]'
                            : 'bg-[#1A1A1A] border-[#1A1A1A] text-[#9A9A9A] hover:text-[#F5F5F0]'
                        }`}
                      >
                        #{tag.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-[#0A0A0A]">
            <button
              type="button"
              onClick={() => {
                setEditingArticle(null);
                setIsNew(false);
              }}
              className="px-4 py-2 bg-[#0A0A0A] text-xs font-mono uppercase text-[#9A9A9A]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] text-xs font-mono uppercase border border-[#5C0A0A] flex items-center gap-2 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save & Publish to Firestore'}</span>
            </button>
          </div>
        </form>
      ) : (
        /* Articles List Table */
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl text-[#F5F5F0] uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#D4AF37]" />
                <span>EDITORIAL ARTICLES ARCHIVE</span>
              </h2>
              <p className="font-mono text-xs text-[#9A9A9A] mt-1">
                {articles.length} dispatches live in Firestore database. Full CRUD lifecycle.
              </p>
            </div>

            <button
              onClick={handleCreateNew}
              className="px-4 py-2 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] text-xs font-mono uppercase flex items-center gap-2 border border-[#5C0A0A] cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>NEW DISPATCH</span>
            </button>
          </div>

          {/* Filters Bar */}
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-3 text-[#9A9A9A]" />
              <input
                type="text"
                placeholder="Search articles by title, excerpt, or slug..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-[#1A1A1A] border border-[#1A1A1A] pl-9 pr-4 py-2 text-xs text-[#F5F5F0]"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-[#1A1A1A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
              >
                <option value="ALL">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="bg-[#1A1A1A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
              >
                <option value="ALL">All Statuses</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="bg-[#1A1A1A] border border-[#1A1A1A] overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#0A0A0A] text-[#9A9A9A] uppercase border-b border-[#1A1A1A]">
                <tr>
                  <th className="p-3">Title</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Market</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0A0A0A]">
                {filteredArticles.map((art) => (
                  <tr key={art.id} className="hover:bg-[#0A0A0A]/50">
                    <td className="p-3 font-medium text-[#F5F5F0] max-w-sm">
                      <div className="font-display text-sm uppercase text-[#F5F5F0] line-clamp-1">{art.title}</div>
                      <div className="font-mono text-[10px] text-[#9A9A9A]">/{art.slug}</div>
                    </td>
                    <td className="p-3 text-[#D4AF37]">{art.category}</td>
                    <td className="p-3 text-[#9A9A9A]">{art.market}</td>
                    <td className="p-3">
                      <button
                        onClick={() => handleToggleStatus(art)}
                        className={`px-2 py-0.5 text-[10px] uppercase border cursor-pointer ${
                          art.status === 'published'
                            ? 'bg-[#5C0A0A]/40 text-[#D4AF37] border-[#5C0A0A]'
                            : 'bg-[#0A0A0A] text-[#9A9A9A] border-[#1A1A1A]'
                        }`}
                        title="Click to toggle Published/Draft"
                      >
                        {art.status}
                      </button>
                    </td>
                    <td className="p-3 text-right space-x-1 whitespace-nowrap">
                      <button
                        onClick={() => {
                          setIsNew(false);
                          setShowPreview(false);
                          setEditingArticle(art);
                        }}
                        className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center p-2 text-[#9A9A9A] hover:text-[#D4AF37] active:text-[#F5F5F0] cursor-pointer"
                        title="Edit Dispatch"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(art)}
                        className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center p-2 text-[#9A9A9A] hover:text-[#5C0A0A] active:text-red-400 cursor-pointer"
                        title="Delete Dispatch"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
