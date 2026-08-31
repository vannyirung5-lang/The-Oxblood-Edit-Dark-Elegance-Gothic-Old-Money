import React, { useState } from 'react';
import { Plus, Trash2, Edit2, Check, X, Tag as TagIcon } from 'lucide-react';
import { Tag, Article } from '../../types';
import { saveTag, deleteTag } from '../../services/db';

interface TagsManagerProps {
  tags: Tag[];
  articles: Article[];
  onRefresh: () => Promise<void>;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}

export const TagsManager: React.FC<TagsManagerProps> = ({
  tags,
  articles,
  onRefresh,
  onError,
  onSuccess,
}) => {
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);

  const getUsageCount = (tagName: string) => {
    return articles.filter((a) => a.tags && a.tags.some((t) => t.toLowerCase() === tagName.toLowerCase())).length;
  };

  const handleCreateNew = () => {
    setIsNew(true);
    setEditingTag({
      id: `tag-${Date.now()}`,
      name: '',
      slug: '',
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTag || !editingTag.name.trim()) return;

    setSaving(true);
    try {
      const slug = editingTag.slug || editingTag.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const tagToSave: Tag = {
        ...editingTag,
        name: editingTag.name.trim(),
        slug,
      };
      await saveTag(tagToSave);
      await onRefresh();
      onSuccess(`Tag "${tagToSave.name}" saved to Firestore.`);
      setEditingTag(null);
      setIsNew(false);
    } catch (err: any) {
      onError(err.message || 'Failed to save tag');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (tag: Tag) => {
    const count = getUsageCount(tag.name);
    const confirmText = count > 0 
      ? `Tag "${tag.name}" is used in ${count} articles. Are you sure you want to delete it from Firestore?`
      : `Are you sure you want to delete tag "${tag.name}"?`;

    if (!window.confirm(confirmText)) return;

    try {
      await deleteTag(tag.id);
      await onRefresh();
      onSuccess(`Tag "${tag.name}" deleted from Firestore.`);
    } catch (err: any) {
      onError(err.message || 'Failed to delete tag');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl text-[#F5F5F0] uppercase tracking-wider flex items-center gap-2">
            <TagIcon className="w-5 h-5 text-[#D4AF37]" />
            <span>EDITORIAL TAXONOMY & TAGS</span>
          </h2>
          <p className="font-mono text-xs text-[#9A9A9A] mt-1">
            Curate thematic micro-genres: Vamp Romantic, Gothic Old Money, Dark Beauty.
          </p>
        </div>

        <button
          onClick={handleCreateNew}
          className="px-4 py-2 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] text-xs font-mono uppercase flex items-center gap-2 border border-[#5C0A0A] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>NEW TAG</span>
        </button>
      </div>

      {/* Edit / Create Form */}
      {editingTag && (
        <form onSubmit={handleSave} className="p-6 bg-[#1A1A1A] border border-[#5C0A0A] space-y-4">
          <div className="flex items-center justify-between border-b border-[#0A0A0A] pb-3">
            <span className="font-mono text-xs text-[#D4AF37] uppercase font-bold">
              {isNew ? 'Create New Tag' : `Edit Tag: ${editingTag.name}`}
            </span>
            <button
              type="button"
              onClick={() => {
                setEditingTag(null);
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
                Tag Name (e.g. Vamp Romantic)
              </label>
              <input
                type="text"
                value={editingTag.name}
                onChange={(e) =>
                  setEditingTag({
                    ...editingTag,
                    name: e.target.value,
                    slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                  })
                }
                required
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">URL Slug</label>
              <input
                type="text"
                value={editingTag.slug}
                onChange={(e) => setEditingTag({ ...editingTag, slug: e.target.value })}
                required
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#0A0A0A]">
            <button
              type="button"
              onClick={() => {
                setEditingTag(null);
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
              <span>{saving ? 'Saving...' : 'Save Tag'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Tags List */}
      <div className="bg-[#1A1A1A] border border-[#1A1A1A] overflow-hidden">
        <table className="w-full text-left text-xs font-mono">
          <thead className="bg-[#0A0A0A] text-[#9A9A9A] uppercase border-b border-[#1A1A1A]">
            <tr>
              <th className="p-3">Tag Name</th>
              <th className="p-3">Slug</th>
              <th className="p-3">Articles Using</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0A0A0A]">
            {tags.map((tag) => {
              const count = getUsageCount(tag.name);
              return (
                <tr key={tag.id} className="hover:bg-[#0A0A0A]/50">
                  <td className="p-3 font-medium text-[#F5F5F0]">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#0A0A0A] border border-[#3D0707] text-[#D4AF37]">
                      #{tag.name}
                    </span>
                  </td>
                  <td className="p-3 text-[#9A9A9A]">/{tag.slug}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 bg-[#0A0A0A] text-[#9A9A9A] border border-[#1A1A1A]">
                      {count} {count === 1 ? 'article' : 'articles'}
                    </span>
                  </td>
                  <td className="p-3 text-right space-x-2">
                    <button
                      onClick={() => {
                        setIsNew(false);
                        setEditingTag(tag);
                      }}
                      className="p-1.5 text-[#9A9A9A] hover:text-[#D4AF37] cursor-pointer"
                      title="Edit Tag"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(tag)}
                      className="p-1.5 text-[#9A9A9A] hover:text-[#5C0A0A] cursor-pointer"
                      title="Delete Tag"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
