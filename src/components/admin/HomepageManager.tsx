import React, { useState } from 'react';
import { Plus, Trash2, Edit2, Check, X, MoveUp, MoveDown, Layout, Eye, EyeOff, Film, Image as ImageIcon } from 'lucide-react';
import { HomepageSection, MediaItem } from '../../types';
import { saveHomepageSection, deleteHomepageSection } from '../../services/db';

interface HomepageManagerProps {
  sections: HomepageSection[];
  media?: MediaItem[];
  onRefresh: () => Promise<void>;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}

export const HomepageManager: React.FC<HomepageManagerProps> = ({
  sections,
  media = [],
  onRefresh,
  onError,
  onSuccess,
}) => {
  const [editingSection, setEditingSection] = useState<HomepageSection | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);

  const sortedSections = [...sections].sort((a, b) => a.order - b.order);

  const handleCreateNew = () => {
    setIsNew(true);
    setEditingSection({
      id: `section-${Date.now()}`,
      sectionKey: `section_${Date.now()}`,
      title: 'New Editorial Block',
      subtitle: 'SUBTITLE · MMXXVI',
      description: 'Atmospheric narrative copy...',
      order: sortedSections.length + 1,
      enabled: true,
      ctaText: 'Explore',
      ctaLink: '#the-edit',
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSection || !editingSection.title.trim()) return;

    setSaving(true);
    try {
      await saveHomepageSection(editingSection);
      await onRefresh();
      onSuccess(`Homepage section "${editingSection.title}" saved.`);
      setEditingSection(null);
      setIsNew(false);
    } catch (err: any) {
      onError(err.message || 'Failed to save section');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (section: HomepageSection) => {
    try {
      const updated = { ...section, enabled: !section.enabled };
      await saveHomepageSection(updated);
      await onRefresh();
      onSuccess(`Section "${section.title}" ${updated.enabled ? 'enabled' : 'disabled'}.`);
    } catch (err: any) {
      onError(err.message || 'Failed to toggle section');
    }
  };

  const handleDelete = async (section: HomepageSection) => {
    if (!window.confirm(`Are you sure you want to delete section "${section.title}"?`)) return;
    try {
      await deleteHomepageSection(section.id);
      await onRefresh();
      onSuccess(`Section "${section.title}" deleted.`);
    } catch (err: any) {
      onError(err.message || 'Failed to delete section');
    }
  };

  const handleMove = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sortedSections.length) return;

    const current = sortedSections[index];
    const other = sortedSections[targetIndex];

    const currentOrder = current.order;
    const otherOrder = other.order;

    try {
      await saveHomepageSection({ ...current, order: otherOrder });
      await saveHomepageSection({ ...other, order: currentOrder });
      await onRefresh();
      onSuccess('Section order updated.');
    } catch (err: any) {
      onError(err.message || 'Failed to update section order');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl text-[#F5F5F0] uppercase tracking-wider flex items-center gap-2">
            <Layout className="w-5 h-5 text-[#D4AF37]" />
            <span>HOMEPAGE SECTION BUILDER</span>
          </h2>
          <p className="font-mono text-xs text-[#9A9A9A] mt-1">
            Toggle visibility, adjust order, and customize editorial narratives on the live homepage.
          </p>
        </div>

        <button
          onClick={handleCreateNew}
          className="px-4 py-2 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] text-xs font-mono uppercase flex items-center gap-2 border border-[#5C0A0A] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>NEW SECTION</span>
        </button>
      </div>

      {/* Edit / Create Form */}
      {editingSection && (
        <form onSubmit={handleSave} className="p-6 bg-[#1A1A1A] border border-[#5C0A0A] space-y-4">
          <div className="flex items-center justify-between border-b border-[#0A0A0A] pb-3">
            <span className="font-mono text-xs text-[#D4AF37] uppercase font-bold">
              {isNew ? 'Create Homepage Section' : `Edit Section: ${editingSection.title}`}
            </span>
            <button
              type="button"
              onClick={() => {
                setEditingSection(null);
                setIsNew(false);
              }}
              className="text-[#9A9A9A] hover:text-[#F5F5F0]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">Section Title</label>
              <input
                type="text"
                value={editingSection.title}
                onChange={(e) => setEditingSection({ ...editingSection, title: e.target.value })}
                required
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] font-display uppercase tracking-wider"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">Subtitle Eyebrow</label>
              <input
                type="text"
                value={editingSection.subtitle || ''}
                onChange={(e) => setEditingSection({ ...editingSection, subtitle: e.target.value })}
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] font-mono"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">Section Identifier Key</label>
              <input
                type="text"
                value={editingSection.sectionKey}
                onChange={(e) => setEditingSection({ ...editingSection, sectionKey: e.target.value })}
                required
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] font-mono"
              />
            </div>

            {media.length > 0 && (
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-mono text-[#D4AF37] uppercase mb-1">
                  Bind Media from Archive Library (Optional)
                </label>
                <select
                  value={editingSection.activeMediaId || ''}
                  onChange={(e) => {
                    const selectedId = e.target.value;
                    const selectedMed = media.find((m) => m.id === selectedId);
                    if (selectedMed) {
                      const isVid = selectedMed.mediaType === 'video' || selectedMed.url.match(/\.(mp4|webm)($|\?)/i) !== null;
                      setEditingSection({
                        ...editingSection,
                        activeMediaId: selectedId,
                        mediaType: isVid ? 'video' : 'image',
                        image: selectedMed.url,
                        videoUrl: isVid ? selectedMed.url : undefined,
                        posterImage: selectedMed.posterUrl || editingSection.posterImage || selectedMed.url,
                      });
                    } else {
                      setEditingSection({
                        ...editingSection,
                        activeMediaId: undefined,
                      });
                    }
                  }}
                  className="w-full bg-[#0A0A0A] border border-[#3D0707] px-3 py-2 text-xs text-[#F5F5F0]"
                >
                  <option value="">-- None (Use Custom Image / Video URLs below) --</option>
                  {media.map((m) => (
                    <option key={m.id} value={m.id}>
                      [{m.sourceType === 'storage' ? 'CLOUD' : 'EXT'}] [{m.mediaType?.toUpperCase() || 'IMAGE'}] {m.title} ({m.category || 'GENERAL'})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">Image URL (or Video Poster)</label>
              <input
                type="url"
                value={editingSection.image || ''}
                onChange={(e) => setEditingSection({ ...editingSection, image: e.target.value })}
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">Video URL (MP4/WebM)</label>
              <input
                type="url"
                value={editingSection.videoUrl || ''}
                onChange={(e) =>
                  setEditingSection({
                    ...editingSection,
                    videoUrl: e.target.value,
                    mediaType: e.target.value ? 'video' : 'image',
                  })
                }
                placeholder="https://... or Cloud Storage URL"
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] font-mono"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">Narrative Description</label>
              <textarea
                value={editingSection.description || ''}
                onChange={(e) => setEditingSection({ ...editingSection, description: e.target.value })}
                rows={2}
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">Primary CTA Label</label>
              <input
                type="text"
                value={editingSection.ctaText || ''}
                onChange={(e) => setEditingSection({ ...editingSection, ctaText: e.target.value })}
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">Primary CTA Link</label>
              <input
                type="text"
                value={editingSection.ctaLink || ''}
                onChange={(e) => setEditingSection({ ...editingSection, ctaLink: e.target.value })}
                className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#0A0A0A]">
            <button
              type="button"
              onClick={() => {
                setEditingSection(null);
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
              <span>{saving ? 'Saving...' : 'Save Section'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Sections List */}
      <div className="space-y-3">
        {sortedSections.map((sec, index) => (
          <div
            key={sec.id}
            className={`p-4 bg-[#1A1A1A] border flex items-center justify-between transition-colors ${
              sec.enabled ? 'border-[#1A1A1A] hover:border-[#3D0707]' : 'border-[#1A1A1A] opacity-60'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="flex flex-col gap-1">
                <button
                  disabled={index === 0}
                  onClick={() => handleMove(index, 'up')}
                  className="text-[#9A9A9A] hover:text-[#D4AF37] disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed"
                >
                  <MoveUp className="w-3.5 h-3.5" />
                </button>
                <button
                  disabled={index === sortedSections.length - 1}
                  onClick={() => handleMove(index, 'down')}
                  className="text-[#9A9A9A] hover:text-[#D4AF37] disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed"
                >
                  <MoveDown className="w-3.5 h-3.5" />
                </button>
              </div>

              <div>
                <div className="font-display text-sm text-[#F5F5F0] uppercase tracking-wider flex items-center gap-2">
                  <span>{sec.title}</span>
                  {!sec.enabled && (
                    <span className="text-[10px] font-mono text-[#9A9A9A] bg-[#0A0A0A] px-1.5 py-0.5 border border-[#1A1A1A]">
                      HIDDEN
                    </span>
                  )}
                </div>
                <div className="font-mono text-[10px] text-[#9A9A9A] mt-0.5">
                  Key: <span className="text-[#D4AF37]">{sec.sectionKey}</span> · Order: #{sec.order}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleToggle(sec)}
                className={`px-3 py-1.5 text-xs font-mono uppercase flex items-center gap-1.5 border cursor-pointer ${
                  sec.enabled
                    ? 'bg-[#5C0A0A] text-[#F5F5F0] border-[#5C0A0A]'
                    : 'bg-[#0A0A0A] text-[#9A9A9A] border-[#1A1A1A]'
                }`}
                title={sec.enabled ? 'Disable on Homepage' : 'Enable on Homepage'}
              >
                {sec.enabled ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                <span>{sec.enabled ? 'Visible' : 'Hidden'}</span>
              </button>

              <button
                onClick={() => {
                  setIsNew(false);
                  setEditingSection(sec);
                }}
                className="p-1.5 text-[#9A9A9A] hover:text-[#D4AF37] cursor-pointer"
                title="Edit Section"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => handleDelete(sec)}
                className="p-1.5 text-[#9A9A9A] hover:text-[#5C0A0A] cursor-pointer"
                title="Delete Section"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
