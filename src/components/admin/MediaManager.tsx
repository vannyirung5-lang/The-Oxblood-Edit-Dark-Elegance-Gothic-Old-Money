import React, { useState, useRef, useMemo } from 'react';
import {
  Plus,
  Trash2,
  Edit2,
  Check,
  Copy,
  Search,
  Image as ImageIcon,
  Video as VideoIcon,
  Upload,
  Cloud,
  ExternalLink,
  Link as LinkIcon,
  Zap,
  X,
  AlertCircle,
  AlertTriangle,
  Film,
  Sparkles,
  Info,
  ShieldCheck,
  RefreshCw,
  Eye,
  SlidersHorizontal,
  ArrowUpDown,
  Filter,
  CheckCircle2,
  XCircle,
  Layers,
  ArrowRight,
  Maximize2,
} from 'lucide-react';
import { MediaItem, MediaType, MediaSourceType, MarketType, HomepageSection } from '../../types';
import {
  saveMediaItem,
  deleteMediaItemWithStorage,
  uploadMediaFileToStorage,
  deleteStorageFile,
  StorageUploadResult,
  ALLOWED_IMAGE_TYPES,
  ALLOWED_VIDEO_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  MAX_VIDEO_SIZE_BYTES,
} from '../../services/db';

interface MediaManagerProps {
  media: MediaItem[];
  sections?: HomepageSection[];
  onRefresh: () => Promise<void>;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
  onSetHeroMedia?: (media: MediaItem, market?: MarketType) => Promise<void>;
}

type SortOption = 'newest' | 'oldest' | 'title' | 'size' | 'type';

export const MediaManager: React.FC<MediaManagerProps> = ({
  media,
  sections = [],
  onRefresh,
  onError,
  onSuccess,
  onSetHeroMedia,
}) => {
  // --- SEARCH, FILTERS & SORTING STATE ---
  const [search, setSearch] = useState('');
  const [selectedMediaType, setSelectedMediaType] = useState<'ALL' | 'IMAGE' | 'VIDEO' | 'EXTERNAL'>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedMarket, setSelectedMarket] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  // --- UI TOGGLES ---
  const [showHeroSection, setShowHeroSection] = useState(true);
  const [showHeroPickerModal, setShowHeroPickerModal] = useState(false);

  // --- DETAIL & EDIT DRAWER / MODALS ---
  const [detailItem, setDetailItem] = useState<MediaItem | null>(null);
  const [editingItem, setEditingItem] = useState<MediaItem | null>(null);
  const [isExternalRegister, setIsExternalRegister] = useState(false);
  const [savingMetadata, setSavingMetadata] = useState(false);

  // --- UPLOAD MODAL STATE ---
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Extracted metadata fields for pending upload
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadAltText, setUploadAltText] = useState('');
  const [uploadCategory, setUploadCategory] = useState<string>('HERO');
  const [uploadMarket, setUploadMarket] = useState<MarketType>('Both');
  const [uploadMediaType, setUploadMediaType] = useState<MediaType>('image');
  const [uploadWidth, setUploadWidth] = useState<number | null>(null);
  const [uploadHeight, setUploadHeight] = useState<number | null>(null);
  const [uploadDuration, setUploadDuration] = useState<number | null>(null);

  // --- REPLACE ASSET MODAL STATE ---
  const [replaceTargetItem, setReplaceTargetItem] = useState<MediaItem | null>(null);
  const [replaceFile, setReplaceFile] = useState<File | null>(null);
  const [replacePreviewUrl, setReplacePreviewUrl] = useState<string | null>(null);
  const [replaceProgress, setReplaceProgress] = useState<number | null>(null);
  const [isReplacing, setIsReplacing] = useState(false);
  const [replaceWidth, setReplaceWidth] = useState<number | null>(null);
  const [replaceHeight, setReplaceHeight] = useState<number | null>(null);
  const [replaceDuration, setReplaceDuration] = useState<number | null>(null);
  const [replaceMediaType, setReplaceMediaType] = useState<MediaType>('image');

  // --- DIRECT LINK / URL MODAL STATE (TELEVERSER PAR LIEN) ---
  const [isDirectLinkModalOpen, setIsDirectLinkModalOpen] = useState(false);
  const [directLinkUrl, setDirectLinkUrl] = useState('');
  const [directLinkTitle, setDirectLinkTitle] = useState('');
  const [directLinkAltText, setDirectLinkAltText] = useState('');
  const [directLinkCategory, setDirectLinkCategory] = useState<string>('HERO');
  const [directLinkMarket, setDirectLinkMarket] = useState<MarketType>('Both');
  const [directLinkMediaType, setDirectLinkMediaType] = useState<MediaType>('image');
  const [directLinkStatus, setDirectLinkStatus] = useState<'idle' | 'validating' | 'valid' | 'error'>('idle');
  const [directLinkDimensions, setDirectLinkDimensions] = useState<{ width: number | null; height: number | null }>({ width: null, height: null });
  const [directLinkSaving, setDirectLinkSaving] = useState(false);

  // --- COPY FEEDBACK ---
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedType, setCopiedType] = useState<'url' | 'path' | 'md' | null>(null);

  // References
  const fileInputRef = useRef<HTMLInputElement>(null);
  const replaceFileInputRef = useRef<HTMLInputElement>(null);

  // Categories list for filtering
  const categories = [
    'ALL',
    'HERO',
    'FASHION',
    'BEAUTY',
    'INTERIORS',
    'THRIFT',
    'COMMERCE',
    'JOURNAL',
    'GENERAL',
  ];

  // Resolve current active hero section
  const heroSection = useMemo(() => {
    return sections.find((s) => s.sectionKey === 'hero' || s.id === 'hero');
  }, [sections]);

  // Resolve active hero media item
  const activeHeroMedia = useMemo(() => {
    if (heroSection?.activeMediaId) {
      const match = media.find((m) => m.id === heroSection.activeMediaId);
      if (match) return match;
    }
    if (heroSection?.videoUrl) {
      const match = media.find((m) => m.url === heroSection.videoUrl);
      if (match) return match;
    }
    if (heroSection?.image) {
      const match = media.find((m) => m.url === heroSection.image);
      if (match) return match;
    }
    // Fallback: any active item marked HERO
    return media.find((m) => m.category?.toUpperCase() === 'HERO' && m.isActive !== false);
  }, [media, heroSection]);

  // Check if an item is currently the active hero
  const isItemActiveHero = (item: MediaItem): boolean => {
    if (activeHeroMedia && activeHeroMedia.id === item.id) return true;
    if (heroSection?.activeMediaId === item.id) return true;
    if (heroSection?.videoUrl && heroSection.videoUrl === item.url) return true;
    if (heroSection?.image && heroSection.image === item.url) return true;
    return false;
  };

  // --- FILTERED & SORTED MEDIA ITEMS ---
  const filteredMedia = useMemo(() => {
    let result = media.filter((item) => {
      // 1. Search Query
      const q = search.trim().toLowerCase();
      if (q) {
        const matchesTitle = item.title?.toLowerCase().includes(q);
        const matchesAlt = item.altText?.toLowerCase().includes(q);
        const matchesCat = item.category?.toLowerCase().includes(q);
        const matchesFilename = item.filename?.toLowerCase().includes(q);
        if (!matchesTitle && !matchesAlt && !matchesCat && !matchesFilename) {
          return false;
        }
      }

      // 2. Media Type Filter
      if (selectedMediaType === 'IMAGE') {
        const isImg = item.mediaType === 'image' || (!item.mediaType && !item.url.match(/\.(mp4|webm)($|\?)/i));
        if (!isImg) return false;
      } else if (selectedMediaType === 'VIDEO') {
        const isVid = item.mediaType === 'video' || item.url.match(/\.(mp4|webm)($|\?)/i) !== null;
        if (!isVid) return false;
      } else if (selectedMediaType === 'EXTERNAL') {
        if (item.sourceType !== 'external') return false;
      }

      // 3. Category Filter
      if (selectedCategory !== 'ALL') {
        if (item.category?.toUpperCase() !== selectedCategory) {
          return false;
        }
      }

      // 4. Market Filter
      if (selectedMarket !== 'ALL') {
        const marketVal = item.market || 'Both';
        if (selectedMarket === 'Both' && marketVal !== 'Both') return false;
        if (selectedMarket === 'US' && marketVal !== 'US' && marketVal !== 'Both') return false;
        if (selectedMarket === 'UK' && marketVal !== 'UK' && marketVal !== 'Both') return false;
      }

      // 5. Status Filter
      if (selectedStatus === 'ACTIVE') {
        if (item.isActive === false) return false;
      } else if (selectedStatus === 'INACTIVE') {
        if (item.isActive !== false) return false;
      }

      return true;
    });

    // Sort items
    result.sort((a, b) => {
      if (sortBy === 'newest') {
        const timeA = new Date(a.createdAt || a.uploadedAt || 0).getTime();
        const timeB = new Date(b.createdAt || b.uploadedAt || 0).getTime();
        return timeB - timeA;
      }
      if (sortBy === 'oldest') {
        const timeA = new Date(a.createdAt || a.uploadedAt || 0).getTime();
        const timeB = new Date(b.createdAt || b.uploadedAt || 0).getTime();
        return timeA - timeB;
      }
      if (sortBy === 'title') {
        return (a.title || '').localeCompare(b.title || '');
      }
      if (sortBy === 'size') {
        return (b.sizeBytes || 0) - (a.sizeBytes || 0);
      }
      if (sortBy === 'type') {
        const typeA = a.mediaType || (a.url.match(/\.(mp4|webm)($|\?)/i) ? 'video' : 'image');
        const typeB = b.mediaType || (b.url.match(/\.(mp4|webm)($|\?)/i) ? 'video' : 'image');
        return typeA.localeCompare(typeB);
      }
      return 0;
    });

    return result;
  }, [media, search, selectedMediaType, selectedCategory, selectedMarket, selectedStatus, sortBy]);

  // Quick stats
  const stats = useMemo(() => {
    const total = media.length;
    const storageCount = media.filter((m) => m.sourceType === 'storage').length;
    const externalCount = media.filter((m) => m.sourceType !== 'storage').length;
    const videoCount = media.filter((m) => m.mediaType === 'video' || m.url.match(/\.(mp4|webm)($|\?)/i)).length;
    const activeCount = media.filter((m) => m.isActive !== false).length;
    return { total, storageCount, externalCount, videoCount, activeCount };
  }, [media]);

  // Format bytes helper
  const formatFileSize = (bytes?: number | null) => {
    if (!bytes || bytes <= 0) return null;
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // Format date helper
  const formatDate = (isoString?: string) => {
    if (!isoString) return '—';
    try {
      return new Date(isoString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return isoString;
    }
  };

  // --- CLIENT-SIDE FILE INSPECTION (FOR UPLOAD) ---
  const handleFileSelect = (file: File) => {
    const mime = file.type.toLowerCase();
    const isImage = ALLOWED_IMAGE_TYPES.includes(mime);
    const isVideo = ALLOWED_VIDEO_TYPES.includes(mime);

    if (!isImage && !isVideo) {
      onError(`Unsupported file type "${file.type}". Allowed: JPG, PNG, WebP, MP4, WebM.`);
      return;
    }

    if (isImage && file.size > MAX_IMAGE_SIZE_BYTES) {
      onError(`Image exceeds 10 MB limit (${(file.size / (1024 * 1024)).toFixed(2)} MB). Please compress.`);
      return;
    }

    if (isVideo && file.size > MAX_VIDEO_SIZE_BYTES) {
      onError(`Video exceeds 150 MB limit (${(file.size / (1024 * 1024)).toFixed(2)} MB). Please compress.`);
      return;
    }

    setSelectedFile(file);
    const previewUrl = URL.createObjectURL(file);
    setFilePreviewUrl(previewUrl);

    // Initial clean title from file name
    const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
    setUploadTitle(cleanName.charAt(0).toUpperCase() + cleanName.slice(1));
    setUploadAltText(`Dark elegance editorial: ${cleanName}`);

    if (isImage) {
      setUploadMediaType('image');
      setUploadDuration(null);
      const img = new Image();
      img.src = previewUrl;
      img.onload = () => {
        setUploadWidth(img.naturalWidth || null);
        setUploadHeight(img.naturalHeight || null);
      };
    } else if (isVideo) {
      setUploadMediaType('video');
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.src = previewUrl;
      video.onloadedmetadata = () => {
        setUploadWidth(video.videoWidth || null);
        setUploadHeight(video.videoHeight || null);
        if (video.duration && !isNaN(video.duration)) {
          setUploadDuration(Math.round(video.duration * 10) / 10);
        } else {
          setUploadDuration(null);
        }
      };
    }
  };

  const cancelUpload = () => {
    if (filePreviewUrl) {
      URL.revokeObjectURL(filePreviewUrl);
    }
    setSelectedFile(null);
    setFilePreviewUrl(null);
    setUploadProgress(null);
    setIsUploading(false);
    setIsUploadModalOpen(false);
  };

  // Execute upload action
  const handleExecuteUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      onError('Please select a file to upload.');
      return;
    }
    if (!uploadTitle.trim()) {
      onError('Please enter an asset title.');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    let storageResult: StorageUploadResult | null = null;

    try {
      // 1. Upload Binary to Cloud Storage with auto local fallback
      storageResult = await uploadMediaFileToStorage(
        selectedFile,
        uploadCategory,
        (progress) => setUploadProgress(progress)
      );

      // 2. Build Firestore Metadata Document
      const mediaId = `media-${Date.now()}`;
      const nowIso = new Date().toISOString();
      const metadataItem: MediaItem = {
        id: mediaId,
        title: uploadTitle.trim(),
        altText: uploadAltText.trim() || uploadTitle.trim(),
        category: uploadCategory,
        filename: selectedFile.name,
        url: storageResult.downloadUrl,
        publicUrl: storageResult.downloadUrl,
        storagePath: storageResult.storagePath,
        sourceType: storageResult.sourceType || 'storage',
        mediaType: uploadMediaType,
        mimeType: storageResult.mimeType,
        sizeBytes: storageResult.sizeBytes,
        width: uploadWidth,
        height: uploadHeight,
        durationSeconds: uploadDuration,
        market: uploadMarket,
        isActive: true,
        uploadedAt: nowIso,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      // 3. Write metadata to Cloud Firestore
      await saveMediaItem(metadataItem);

      await onRefresh();
      if (storageResult.sourceType === 'local') {
        onSuccess(`Vidéo/Média "${uploadTitle}" enregistrée avec succès dans le stockage local persistant (IndexedDB) & indexée dans Firestore.`);
      } else {
        onSuccess(`Asset "${uploadTitle}" uploaded to Cloud Storage & indexed in Firestore.`);
      }
      cancelUpload();
    } catch (err: any) {
      // Orphaned Asset Cleanup
      if (storageResult && storageResult.storagePath) {
        try {
          await deleteStorageFile(storageResult.storagePath);
        } catch (cleanupErr) {
          console.error('Failed to cleanup orphaned storage file:', cleanupErr);
        }
      }
      onError(`Upload failed: ${err.message || 'Unknown error during upload'}`);
    } finally {
      setIsUploading(false);
      setUploadProgress(null);
    }
  };

  // --- REPLACE ASSET WORKFLOW ---
  const handleReplaceFileSelect = (file: File) => {
    const mime = file.type.toLowerCase();
    const isImage = ALLOWED_IMAGE_TYPES.includes(mime);
    const isVideo = ALLOWED_VIDEO_TYPES.includes(mime);

    if (!isImage && !isVideo) {
      onError(`Unsupported file type "${file.type}". Allowed: JPG, PNG, WebP, MP4, WebM.`);
      return;
    }

    if (isImage && file.size > MAX_IMAGE_SIZE_BYTES) {
      onError(`Image exceeds 10 MB limit (${(file.size / (1024 * 1024)).toFixed(2)} MB).`);
      return;
    }

    if (isVideo && file.size > MAX_VIDEO_SIZE_BYTES) {
      onError(`Video exceeds 150 MB limit (${(file.size / (1024 * 1024)).toFixed(2)} MB).`);
      return;
    }

    setReplaceFile(file);
    const previewUrl = URL.createObjectURL(file);
    setReplacePreviewUrl(previewUrl);

    if (isImage) {
      setReplaceMediaType('image');
      setReplaceDuration(null);
      const img = new Image();
      img.src = previewUrl;
      img.onload = () => {
        setReplaceWidth(img.naturalWidth || null);
        setReplaceHeight(img.naturalHeight || null);
      };
    } else if (isVideo) {
      setReplaceMediaType('video');
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.src = previewUrl;
      video.onloadedmetadata = () => {
        setReplaceWidth(video.videoWidth || null);
        setReplaceHeight(video.videoHeight || null);
        if (video.duration && !isNaN(video.duration)) {
          setReplaceDuration(Math.round(video.duration * 10) / 10);
        }
      };
    }
  };

  const cancelReplace = () => {
    if (replacePreviewUrl) {
      URL.revokeObjectURL(replacePreviewUrl);
    }
    setReplaceTargetItem(null);
    setReplaceFile(null);
    setReplacePreviewUrl(null);
    setReplaceProgress(null);
    setIsReplacing(false);
  };

  const handleExecuteReplace = async () => {
    if (!replaceTargetItem || !replaceFile) return;

    setIsReplacing(true);
    setReplaceProgress(0);

    const oldStoragePath = replaceTargetItem.storagePath;
    let newStorageResult: StorageUploadResult | null = null;

    try {
      // 1. Upload replacement binary to Storage
      newStorageResult = await uploadMediaFileToStorage(
        replaceFile,
        replaceTargetItem.category || 'general',
        (progress) => setReplaceProgress(progress)
      );

      // 2. Update Firestore metadata
      const updatedItem: MediaItem = {
        ...replaceTargetItem,
        url: newStorageResult.downloadUrl,
        publicUrl: newStorageResult.downloadUrl,
        storagePath: newStorageResult.storagePath,
        sourceType: newStorageResult.sourceType || replaceTargetItem.sourceType || 'storage',
        filename: replaceFile.name,
        mimeType: newStorageResult.mimeType,
        sizeBytes: newStorageResult.sizeBytes,
        mediaType: replaceMediaType,
        width: replaceWidth ?? replaceTargetItem.width,
        height: replaceHeight ?? replaceTargetItem.height,
        durationSeconds: replaceDuration ?? replaceTargetItem.durationSeconds,
        updatedAt: new Date().toISOString(),
      };

      await saveMediaItem(updatedItem);

      // 3. Delete old binary file from Storage if path changed
      if (oldStoragePath && oldStoragePath !== newStorageResult.storagePath) {
        await deleteStorageFile(oldStoragePath);
      }

      await onRefresh();
      onSuccess(`Asset "${replaceTargetItem.title}" binary safely replaced.`);
      if (detailItem && detailItem.id === replaceTargetItem.id) {
        setDetailItem(updatedItem);
      }
      cancelReplace();
    } catch (err: any) {
      // Cleanup new storage file if metadata update failed
      if (newStorageResult && newStorageResult.storagePath) {
        try {
          await deleteStorageFile(newStorageResult.storagePath);
        } catch (cleanupErr) {
          console.error('Failed to cleanup new replacement file:', cleanupErr);
        }
      }
      onError(`Replacement failed: ${err.message || 'Unknown error'}`);
    } finally {
      setIsReplacing(false);
      setReplaceProgress(null);
    }
  };

  // --- DIRECT LINK IMPORT / HERO ASSIGNMENT (TELEVERSER PAR LIEN) ---
  const openDirectLinkModal = (initialCategory = 'HERO') => {
    setIsDirectLinkModalOpen(true);
    setDirectLinkUrl('');
    setDirectLinkTitle('');
    setDirectLinkAltText('');
    setDirectLinkCategory(initialCategory);
    setDirectLinkMarket('Both');
    setDirectLinkMediaType('image');
    setDirectLinkStatus('idle');
    setDirectLinkDimensions({ width: null, height: null });
  };

  const handleDirectLinkUrlChange = (url: string) => {
    setDirectLinkUrl(url);
    const trimmed = url.trim();
    if (!trimmed) {
      setDirectLinkStatus('idle');
      setDirectLinkDimensions({ width: null, height: null });
      return;
    }

    const isVid = trimmed.match(/\.(mp4|webm)($|\?)/i) !== null;
    const mediaType: MediaType = isVid ? 'video' : 'image';
    setDirectLinkMediaType(mediaType);

    // Auto-generate title from URL if not already typed
    if (!directLinkTitle) {
      try {
        const urlObj = new URL(trimmed);
        const lastPart = urlObj.pathname.split('/').filter(Boolean).pop() || 'media asset';
        const clean = decodeURIComponent(lastPart).replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
        if (clean.length > 2 && clean.length < 50) {
          setDirectLinkTitle(clean.charAt(0).toUpperCase() + clean.slice(1));
          setDirectLinkAltText(`Dark elegance editorial: ${clean}`);
        } else {
          setDirectLinkTitle('Dark Elegance Editorial Asset');
          setDirectLinkAltText('Dark elegance chiaroscuro luxury editorial asset');
        }
      } catch {
        setDirectLinkTitle('Dark Elegance Editorial Asset');
        setDirectLinkAltText('Dark elegance chiaroscuro luxury editorial asset');
      }
    }

    if (isVid) {
      setDirectLinkStatus('valid');
      setDirectLinkDimensions({ width: 1920, height: 1080 });
    } else {
      setDirectLinkStatus('validating');
      const img = new Image();
      img.src = trimmed;
      img.onload = () => {
        setDirectLinkStatus('valid');
        setDirectLinkDimensions({ width: img.naturalWidth || null, height: img.naturalHeight || null });
      };
      img.onerror = () => {
        // May be valid on external servers that restrict hotlinking CORS in Image() object
        setDirectLinkStatus('valid');
      };
    }
  };

  const handleExecuteDirectLinkSave = async (setAsHero: boolean) => {
    const trimmedUrl = directLinkUrl.trim();
    if (!trimmedUrl) {
      onError('Please paste a valid image or video URL.');
      return;
    }

    setDirectLinkSaving(true);
    try {
      const newItem: MediaItem = {
        id: `media_url_${Date.now()}`,
        title: directLinkTitle.trim() || 'Curated Editorial Asset',
        url: trimmedUrl,
        publicUrl: trimmedUrl,
        altText: directLinkAltText.trim() || `Dark elegance editorial asset: ${directLinkTitle.trim() || 'media'}`,
        category: directLinkCategory,
        filename: `url_${Date.now()}.${directLinkMediaType === 'video' ? 'mp4' : 'jpg'}`,
        uploadedAt: new Date().toISOString(),
        sourceType: 'external',
        mediaType: directLinkMediaType,
        market: directLinkMarket,
        width: directLinkDimensions.width ?? null,
        height: directLinkDimensions.height ?? null,
        isActive: true,
      };

      await saveMediaItem(newItem);

      if (setAsHero && onSetHeroMedia) {
        await onSetHeroMedia(newItem, directLinkMarket);
        onSuccess(`"${newItem.title}" added to archive and activated as HOMEPAGE HERO!`);
      } else {
        onSuccess(`Media asset "${newItem.title}" successfully added to archive.`);
      }

      await onRefresh();
      setIsDirectLinkModalOpen(false);
      setDirectLinkUrl('');
      setDirectLinkTitle('');
      setDirectLinkAltText('');
      setDirectLinkStatus('idle');
      setDirectLinkDimensions({ width: null, height: null });
    } catch (err: any) {
      onError(err.message || 'Failed to save media link');
    } finally {
      setDirectLinkSaving(false);
    }
  };

  // --- SAVE METADATA (EDITING) ---
  const handleSaveMetadata = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editingItem.title.trim() || !editingItem.url.trim()) return;

    setSavingMetadata(true);
    try {
      const itemToSave: MediaItem = {
        ...editingItem,
        sourceType: editingItem.sourceType || 'external',
        mediaType: editingItem.mediaType || (editingItem.url.match(/\.(mp4|webm)($|\?)/i) ? 'video' : 'image'),
        updatedAt: new Date().toISOString(),
      };

      await saveMediaItem(itemToSave);
      await onRefresh();
      onSuccess(`Metadata for "${itemToSave.title}" saved.`);
      if (detailItem && detailItem.id === itemToSave.id) {
        setDetailItem(itemToSave);
      }
      setEditingItem(null);
      setIsExternalRegister(false);
    } catch (err: any) {
      onError(err.message || 'Failed to save media metadata');
    } finally {
      setSavingMetadata(false);
    }
  };

  // --- SAFE DELETE (PROTECTS ACTIVE HERO) ---
  const handleDelete = async (item: MediaItem) => {
    // 1. Safe hero check
    if (isItemActiveHero(item)) {
      onError(
        `SAFEGUARD ACTIVE: Cannot delete "${item.title}" because it is currently the LIVE ACTIVE HERO on the homepage.\n\nPlease assign another hero in the Hero Command area first before deleting this media.`
      );
      return;
    }

    const isStorage = item.sourceType === 'storage';
    const confirmMsg = isStorage
      ? `Permanently delete "${item.title}"?\n\nThis will remove the binary file from Firebase Cloud Storage (${item.storagePath}) and delete the Firestore metadata record.`
      : `Delete external media metadata for "${item.title}" from archive?`;

    if (!window.confirm(confirmMsg)) return;

    try {
      await deleteMediaItemWithStorage(item);
      await onRefresh();
      onSuccess(`Media "${item.title}" deleted.`);
      if (detailItem && detailItem.id === item.id) {
        setDetailItem(null);
      }
    } catch (err: any) {
      onError(err.message || 'Failed to delete media asset');
    }
  };

  // --- HERO SELECTION & VALIDATION ---
  const handleSetAsHero = async (item: MediaItem, marketOverride?: MarketType) => {
    // 1. Validation: active status
    if (item.isActive === false) {
      onError('Cannot set an INACTIVE media item as the active Hero. Please activate it first.');
      return;
    }

    // 2. Validation: renderable asset check
    if (!item.url || !item.url.trim()) {
      onError('Media item has no valid renderable URL.');
      return;
    }

    if (onSetHeroMedia) {
      try {
        await onSetHeroMedia(item, marketOverride || item.market || 'Both');
        onSuccess(`"${item.title}" successfully set as active homepage Hero!`);
        setShowHeroPickerModal(false);
      } catch (err: any) {
        onError(err.message || 'Failed to update hero media');
      }
    }
  };

  // --- QUICK CLIPBOARD ACTIONS ---
  const copyToClipboard = (text: string, id: string, type: 'url' | 'path' | 'md') => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setCopiedType(type);
    setTimeout(() => {
      setCopiedId(null);
      setCopiedType(null);
    }, 2000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* 1. COMMAND CENTRE HEADER & STATS */}
      <div className="bg-[#141414] border border-[#1A1A1A] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-[#5C0A0A] flex items-center justify-center border border-[#5C0A0A]">
                <Layers className="w-4 h-4 text-[#D4AF37]" />
              </div>
              <h2 className="font-display text-xl sm:text-2xl text-[#F5F5F0] tracking-wider uppercase">
                MEDIA COMMAND CENTRE
              </h2>
            </div>
            <p className="font-mono text-xs text-[#9A9A9A] mt-1.5 max-w-3xl">
              Central editorial repository for Homepage Hero, Journal, Fashion, Beauty, Interiors, Thrift, Commerce, and Pinterest assets.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => {
                setIsUploadModalOpen(true);
                setSelectedFile(null);
                setFilePreviewUrl(null);
              }}
              className="px-4 py-2.5 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] text-xs font-mono uppercase flex items-center gap-2 border border-[#5C0A0A] cursor-pointer shadow-lg transition-colors"
            >
              <Upload className="w-4 h-4 text-[#D4AF37]" />
              <span>UPLOAD FILE</span>
            </button>

            <button
              onClick={() => openDirectLinkModal('HERO')}
              className="px-4 py-2.5 bg-[#141414] hover:bg-[#1F1F1F] text-[#D4AF37] hover:text-[#F5F5F0] text-xs font-mono uppercase flex items-center gap-2 border border-[#D4AF37]/50 hover:border-[#D4AF37] cursor-pointer shadow-md transition-all"
              title="Add image or video by pasting link only"
            >
              <LinkIcon className="w-4 h-4 text-[#D4AF37]" />
              <span>IMPORT VIA LINK (COLLER UN LIEN)</span>
            </button>

            <button
              onClick={() => onRefresh()}
              className="p-2.5 bg-[#1A1A1A] hover:bg-[#0A0A0A] text-[#9A9A9A] hover:text-[#D4AF37] border border-[#1A1A1A] cursor-pointer"
              title="Refresh Media Archive"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Real-Time Stats Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-3 border-t border-[#1A1A1A] text-xs font-mono">
          <div className="bg-[#0A0A0A] p-2.5 border border-[#1A1A1A]">
            <div className="text-[10px] text-[#9A9A9A] uppercase">Total Assets</div>
            <div className="text-base text-[#F5F5F0] font-bold mt-0.5">{stats.total}</div>
          </div>
          <div className="bg-[#0A0A0A] p-2.5 border border-[#1A1A1A]">
            <div className="text-[10px] text-[#9A9A9A] uppercase">Cloud Storage</div>
            <div className="text-base text-[#D4AF37] font-bold mt-0.5">{stats.storageCount}</div>
          </div>
          <div className="bg-[#0A0A0A] p-2.5 border border-[#1A1A1A]">
            <div className="text-[10px] text-[#9A9A9A] uppercase">External Links</div>
            <div className="text-base text-[#9A9A9A] font-bold mt-0.5">{stats.externalCount}</div>
          </div>
          <div className="bg-[#0A0A0A] p-2.5 border border-[#1A1A1A]">
            <div className="text-[10px] text-[#9A9A9A] uppercase">Videos</div>
            <div className="text-base text-[#F5F5F0] font-bold mt-0.5">{stats.videoCount}</div>
          </div>
          <div className="bg-[#0A0A0A] p-2.5 border border-[#1A1A1A] col-span-2 sm:col-span-1">
            <div className="text-[10px] text-[#9A9A9A] uppercase">Active Status</div>
            <div className="text-base text-emerald-400 font-bold mt-0.5">{stats.activeCount} / {stats.total}</div>
          </div>
        </div>
      </div>

      {/* 2. DEDICATED HERO MANAGEMENT AREA */}
      <div className="bg-[#141414] border border-[#3D0707] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#1A1A1A] pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#D4AF37]" />
            <h3 className="font-display text-sm sm:text-base text-[#F5F5F0] uppercase tracking-wider">
              HOMEPAGE HERO COMMAND
            </h3>
            <span className="px-2 py-0.5 bg-[#5C0A0A]/70 text-[9px] font-mono text-[#D4AF37] border border-[#5C0A0A]">
              16:9 CHIAROSCURO
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => openDirectLinkModal('HERO')}
              className="px-3 py-1.5 bg-[#1A1A1A] hover:bg-[#252525] text-[#D4AF37] hover:text-[#F5F5F0] text-xs font-mono uppercase flex items-center gap-1.5 border border-[#D4AF37]/40 cursor-pointer shadow-sm"
              title="Paste an image or video URL to set directly as Hero"
            >
              <Zap className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>PASTE HERO URL DIRECTLY</span>
            </button>
            <button
              onClick={() => setShowHeroPickerModal(true)}
              className="px-3 py-1.5 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] text-xs font-mono uppercase flex items-center gap-1.5 border border-[#5C0A0A] cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>CHOOSE FROM ARCHIVE</span>
            </button>
            <button
              onClick={() => setShowHeroSection(!showHeroSection)}
              className="text-[10px] font-mono text-[#9A9A9A] hover:text-[#F5F5F0] p-1.5"
            >
              {showHeroSection ? 'Collapse' : 'Expand'}
            </button>
          </div>
        </div>

        {showHeroSection && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            {/* Live Hero Preview Container */}
            <div className="md:col-span-5 aspect-[16/9] bg-[#0A0A0A] border border-[#3D0707] relative overflow-hidden flex items-center justify-center group">
              {activeHeroMedia ? (
                activeHeroMedia.mediaType === 'video' || activeHeroMedia.url.match(/\.(mp4|webm)($|\?)/i) ? (
                  <video
                    src={activeHeroMedia.url}
                    poster={activeHeroMedia.posterUrl}
                    muted
                    loop
                    playsInline
                    controls
                    className="w-full h-full object-cover object-right"
                  />
                ) : (
                  <img
                    src={activeHeroMedia.url}
                    alt={activeHeroMedia.altText || activeHeroMedia.title}
                    className="w-full h-full object-cover object-right"
                  />
                )
              ) : (
                <div className="text-center p-4">
                  <Film className="w-8 h-8 text-[#9A9A9A] mx-auto mb-2 opacity-50" />
                  <span className="text-xs font-mono text-[#9A9A9A]">Default System Hero Active</span>
                </div>
              )}

              {/* Status Badge */}
              <div className="absolute top-2 left-2 flex items-center gap-1.5 pointer-events-none">
                <span className="px-2 py-0.5 bg-[#0A0A0A]/90 text-[9px] font-mono uppercase text-[#D4AF37] border border-[#D4AF37]/40 flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5 text-[#D4AF37]" />
                  <span>ACTIVE HERO</span>
                </span>
                {activeHeroMedia?.mediaType === 'video' && (
                  <span className="px-1.5 py-0.5 bg-[#5C0A0A]/90 text-[8px] font-mono uppercase text-[#F5F5F0]">
                    VIDEO
                  </span>
                )}
              </div>
            </div>

            {/* Hero Details & Target Market Control */}
            <div className="md:col-span-7 space-y-3">
              <div className="space-y-1">
                <div className="text-[10px] font-mono text-[#9A9A9A] uppercase">Currently Bound Asset</div>
                <div className="text-sm sm:text-base font-display font-medium text-[#F5F5F0]">
                  {activeHeroMedia ? activeHeroMedia.title : 'System Default Fallback Hero'}
                </div>
                {activeHeroMedia?.altText && (
                  <div className="text-xs font-serif text-[#9A9A9A] italic line-clamp-2">
                    "{activeHeroMedia.altText}"
                  </div>
                )}
              </div>

              {/* Technical Specifications Line */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[#1A1A1A] text-[10px] font-mono text-[#9A9A9A]">
                <div>
                  <span className="text-[#F5F5F0]">Type:</span>{' '}
                  {activeHeroMedia?.mediaType?.toUpperCase() || 'IMAGE'}
                </div>
                <div>
                  <span className="text-[#F5F5F0]">Source:</span>{' '}
                  {activeHeroMedia?.sourceType === 'storage' ? 'Cloud Storage' : 'External URL'}
                </div>
                <div>
                  <span className="text-[#F5F5F0]">Market:</span>{' '}
                  <span className="text-[#D4AF37] font-bold">{activeHeroMedia?.market || 'Both'}</span>
                </div>
                <div>
                  <span className="text-[#F5F5F0]">Size:</span>{' '}
                  {formatFileSize(activeHeroMedia?.sizeBytes) || '—'}
                </div>
              </div>

              {/* Quick Hero Market Switcher */}
              {activeHeroMedia && (
                <div className="flex items-center gap-3 pt-2">
                  <span className="text-[10px] font-mono uppercase text-[#9A9A9A]">Target Market:</span>
                  <div className="flex items-center gap-1">
                    {(['Both', 'US', 'UK'] as MarketType[]).map((market) => (
                      <button
                        key={market}
                        onClick={() => handleSetAsHero(activeHeroMedia, market)}
                        className={`px-2.5 py-1 text-[10px] font-mono uppercase border cursor-pointer ${
                          (activeHeroMedia.market || 'Both') === market
                            ? 'bg-[#5C0A0A] border-[#5C0A0A] text-[#F5F5F0] font-bold'
                            : 'bg-[#0A0A0A] border-[#1A1A1A] text-[#9A9A9A] hover:text-[#F5F5F0]'
                        }`}
                      >
                        {market === 'Both' ? 'Global (Both)' : `${market} Edition`}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => setDetailItem(activeHeroMedia)}
                    className="ml-auto text-[10px] font-mono text-[#D4AF37] hover:underline flex items-center gap-1"
                  >
                    <Maximize2 className="w-3 h-3" />
                    <span>Inspect Hero Details</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 3. SEARCH, FILTERS & SORTING TOOLBAR */}
      <div className="bg-[#141414] border border-[#1A1A1A] p-4 space-y-3">
        {/* Search Bar */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-3 text-[#9A9A9A]" />
            <input
              type="text"
              placeholder="Search by title, alt text, filename, category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#0A0A0A] border border-[#1A1A1A] pl-9 pr-8 py-2 text-xs text-[#F5F5F0] focus:border-[#5C0A0A] focus:outline-none"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-2.5 text-[#9A9A9A] hover:text-[#F5F5F0]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Media Type Filter */}
          <div className="flex items-center gap-1 bg-[#0A0A0A] p-1 border border-[#1A1A1A]">
            {(['ALL', 'IMAGE', 'VIDEO', 'EXTERNAL'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setSelectedMediaType(t)}
                className={`px-2.5 py-1 text-[10px] font-mono uppercase cursor-pointer transition-colors ${
                  selectedMediaType === t
                    ? 'bg-[#5C0A0A] text-[#F5F5F0]'
                    : 'text-[#9A9A9A] hover:text-[#F5F5F0]'
                }`}
              >
                {t === 'ALL' ? 'ALL TYPES' : t}
              </button>
            ))}
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-1.5 bg-[#0A0A0A] px-2.5 py-1 border border-[#1A1A1A]">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#D4AF37]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bg-transparent text-[10px] font-mono uppercase text-[#F5F5F0] focus:outline-none cursor-pointer"
            >
              <option value="newest" className="bg-[#0A0A0A]">Newest First</option>
              <option value="oldest" className="bg-[#0A0A0A]">Oldest First</option>
              <option value="title" className="bg-[#0A0A0A]">Title (A-Z)</option>
              <option value="size" className="bg-[#0A0A0A]">File Size (Largest)</option>
              <option value="type" className="bg-[#0A0A0A]">Media Type (Videos First)</option>
            </select>
          </div>
        </div>

        {/* Category, Market & Status Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#1A1A1A]">
          {/* Category Filter */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 max-w-full">
            <span className="text-[9px] font-mono text-[#9A9A9A] uppercase mr-1">Category:</span>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 text-[9px] font-mono uppercase whitespace-nowrap border cursor-pointer transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[#5C0A0A] border-[#5C0A0A] text-[#F5F5F0]'
                    : 'bg-[#0A0A0A] border-[#1A1A1A] text-[#9A9A9A] hover:text-[#F5F5F0]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Market & Status Filter Buttons */}
          <div className="flex items-center gap-2">
            {/* Market */}
            <div className="flex items-center gap-1 bg-[#0A0A0A] p-0.5 border border-[#1A1A1A]">
              <span className="text-[9px] font-mono text-[#9A9A9A] uppercase px-1.5">Market:</span>
              {(['ALL', 'Both', 'US', 'UK'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setSelectedMarket(m)}
                  className={`px-2 py-0.5 text-[9px] font-mono uppercase cursor-pointer ${
                    selectedMarket === m
                      ? 'bg-[#5C0A0A] text-[#F5F5F0]'
                      : 'text-[#9A9A9A] hover:text-[#F5F5F0]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            {/* Status */}
            <div className="flex items-center gap-1 bg-[#0A0A0A] p-0.5 border border-[#1A1A1A]">
              <span className="text-[9px] font-mono text-[#9A9A9A] uppercase px-1.5">Status:</span>
              {(['ALL', 'ACTIVE', 'INACTIVE'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setSelectedStatus(s)}
                  className={`px-2 py-0.5 text-[9px] font-mono uppercase cursor-pointer ${
                    selectedStatus === s
                      ? 'bg-[#5C0A0A] text-[#F5F5F0]'
                      : 'text-[#9A9A9A] hover:text-[#F5F5F0]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results Counter */}
        <div className="flex items-center justify-between text-[10px] font-mono text-[#9A9A9A] pt-1">
          <span>
            Showing <span className="text-[#F5F5F0] font-bold">{filteredMedia.length}</span> of{' '}
            <span className="text-[#F5F5F0]">{media.length}</span> media assets
          </span>
          {(search || selectedMediaType !== 'ALL' || selectedCategory !== 'ALL' || selectedMarket !== 'ALL' || selectedStatus !== 'ALL') && (
            <button
              onClick={() => {
                setSearch('');
                setSelectedMediaType('ALL');
                setSelectedCategory('ALL');
                setSelectedMarket('ALL');
                setSelectedStatus('ALL');
              }}
              className="text-[#D4AF37] hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* 4. MEDIA GRID */}
      {filteredMedia.length === 0 ? (
        <div className="bg-[#141414] border border-[#1A1A1A] p-12 text-center space-y-3">
          <ImageIcon className="w-10 h-10 text-[#9A9A9A] mx-auto opacity-40" />
          <div className="font-display text-base text-[#F5F5F0] uppercase">No Matching Media Found</div>
          <p className="font-mono text-xs text-[#9A9A9A] max-w-md mx-auto">
            Try adjusting your search query, clearing filters, or uploading new chiaroscuro photography & cinematic video.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredMedia.map((item) => {
            const isVideo = item.mediaType === 'video' || item.url.match(/\.(mp4|webm)($|\?)/i) !== null;
            const isStorage = item.sourceType === 'storage';
            const isActiveHero = isItemActiveHero(item);
            const isInactive = item.isActive === false;

            return (
              <div
                key={item.id}
                className={`bg-[#141414] border p-3 flex flex-col justify-between transition-colors relative group ${
                  isActiveHero
                    ? 'border-[#D4AF37]/80 ring-1 ring-[#D4AF37]/50'
                    : isInactive
                    ? 'border-[#1A1A1A] opacity-75'
                    : 'border-[#1A1A1A] hover:border-[#3D0707]'
                }`}
              >
                <div>
                  {/* Media Thumbnail Container */}
                  <div
                    onClick={() => setDetailItem(item)}
                    className="h-44 overflow-hidden bg-[#0A0A0A] relative border border-[#0A0A0A] cursor-pointer group/thumb"
                  >
                    {isVideo ? (
                      <video
                        src={item.url}
                        poster={item.posterUrl}
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-cover"
                        onMouseEnter={(e) => (e.target as HTMLVideoElement).play().catch(() => {})}
                        onMouseLeave={(e) => {
                          const v = e.target as HTMLVideoElement;
                          v.pause();
                          v.currentTime = 0;
                        }}
                      />
                    ) : (
                      <img
                        src={item.url}
                        alt={item.altText || item.title}
                        className="w-full h-full object-cover group-hover/thumb:scale-105 transition-transform duration-500"
                        loading="lazy"
                        onError={(e) => {
                          (e.target as HTMLElement).setAttribute(
                            'src',
                            'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80'
                          );
                        }}
                      />
                    )}

                    {/* Overlay Hover Prompt */}
                    <div className="absolute inset-0 bg-[#0A0A0A]/60 opacity-0 group-hover/thumb:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <span className="px-3 py-1.5 bg-[#5C0A0A] text-[#F5F5F0] text-[10px] font-mono uppercase flex items-center gap-1 shadow-lg">
                        <Eye className="w-3 h-3 text-[#D4AF37]" />
                        <span>Inspect Asset</span>
                      </span>
                    </div>

                    {/* Top Badges */}
                    <div className="absolute top-1.5 left-1.5 flex flex-col gap-1 pointer-events-none">
                      {isActiveHero && (
                        <span className="px-2 py-0.5 bg-[#0A0A0A]/95 text-[8px] font-mono uppercase text-[#D4AF37] font-bold border border-[#D4AF37] flex items-center gap-1 shadow-lg">
                          <Sparkles className="w-2.5 h-2.5 text-[#D4AF37]" />
                          <span>ACTIVE HERO</span>
                        </span>
                      )}
                      {item.category && (
                        <span className="px-2 py-0.5 bg-[#0A0A0A]/90 text-[8px] font-mono uppercase text-[#F5F5F0] border border-[#3D0707]">
                          {item.category}
                        </span>
                      )}
                      {isVideo && (
                        <span className="px-1.5 py-0.5 bg-[#5C0A0A]/90 text-[8px] font-mono uppercase text-[#F5F5F0] flex items-center gap-1 border border-[#5C0A0A]">
                          <Film className="w-2.5 h-2.5 text-[#D4AF37]" />
                          <span>VIDEO</span>
                        </span>
                      )}
                    </div>

                    {/* Top Right Source & Market Badges */}
                    <div className="absolute top-1.5 right-1.5 flex items-center gap-1 pointer-events-none">
                      <span
                        className={`px-1.5 py-0.5 text-[8px] font-mono uppercase border ${
                          isStorage
                            ? 'bg-[#0A0A0A]/90 text-[#D4AF37] border-[#D4AF37]/50'
                            : 'bg-[#0A0A0A]/90 text-[#9A9A9A] border-[#1A1A1A]'
                        }`}
                      >
                        {isStorage ? 'CLOUD' : 'EXT'}
                      </span>
                      {item.market && item.market !== 'Both' && (
                        <span className="px-1.5 py-0.5 bg-[#0A0A0A]/90 text-[8px] font-mono text-[#F5F5F0] border border-[#1A1A1A]">
                          {item.market}
                        </span>
                      )}
                    </div>

                    {/* Bottom Status / Duration Overlay */}
                    <div className="absolute bottom-1.5 right-1.5 flex items-center gap-1 pointer-events-none">
                      {isInactive && (
                        <span className="px-1.5 py-0.5 bg-rose-950/90 text-[8px] font-mono text-rose-300 border border-rose-800">
                          INACTIVE
                        </span>
                      )}
                      {item.durationSeconds && (
                        <span className="px-1.5 py-0.5 bg-[#0A0A0A]/90 text-[8px] font-mono text-[#F5F5F0]">
                          {item.durationSeconds}s
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Alt text */}
                  <div className="mt-2.5 space-y-1">
                    <div
                      onClick={() => setDetailItem(item)}
                      className="text-xs font-medium text-[#F5F5F0] hover:text-[#D4AF37] cursor-pointer truncate"
                      title={item.title}
                    >
                      {item.title}
                    </div>
                    <div className="text-[10px] font-mono text-[#9A9A9A] line-clamp-1">
                      {item.altText || 'No accessible alt text provided'}
                    </div>

                    {/* Metadata specs row */}
                    <div className="flex items-center gap-2 text-[9px] font-mono text-[#9A9A9A]/80 pt-0.5">
                      {item.width && item.height && (
                        <span>{item.width}×{item.height}</span>
                      )}
                      {item.sizeBytes && <span>· {formatFileSize(item.sizeBytes)}</span>}
                      <span>· {formatDate(item.uploadedAt || item.createdAt)}</span>
                    </div>
                  </div>
                </div>

                {/* Card Action Controls */}
                <div className="pt-3 mt-3 border-t border-[#1A1A1A] space-y-2">
                  {/* Hero Quick Bind Button */}
                  {onSetHeroMedia && !isActiveHero && (
                    <button
                      onClick={() => handleSetAsHero(item)}
                      disabled={isInactive}
                      className="w-full py-1 bg-[#0A0A0A] hover:bg-[#3D0707] text-[#D4AF37] text-[10px] font-mono uppercase flex items-center justify-center gap-1.5 border border-[#3D0707] disabled:opacity-40 cursor-pointer transition-colors"
                      title={isInactive ? 'Activate asset first to set as Hero' : 'Set as live homepage Hero'}
                    >
                      <Sparkles className="w-3 h-3 text-[#D4AF37]" />
                      <span>Set as Hero</span>
                    </button>
                  )}

                  {isActiveHero && (
                    <div className="w-full py-1 bg-[#0A0A0A] text-[#D4AF37] text-[10px] font-mono uppercase flex items-center justify-center gap-1.5 border border-[#D4AF37]/50 font-bold">
                      <Sparkles className="w-3 h-3 text-[#D4AF37]" />
                      <span>Current Hero</span>
                    </div>
                  )}

                  {/* Actions Row */}
                  <div className="flex items-center justify-between text-[10px] font-mono pt-1">
                    {/* Copy URL */}
                    <button
                      onClick={() => copyToClipboard(item.url, item.id, 'url')}
                      className="text-[#D4AF37] hover:underline flex items-center gap-1 cursor-pointer"
                      title="Copy Public URL"
                    >
                      {copiedId === item.id && copiedType === 'url' ? (
                        <Check className="w-3 h-3 text-[#D4AF37]" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>{copiedId === item.id && copiedType === 'url' ? 'Copied' : 'URL'}</span>
                    </button>

                    {/* Copy Markdown */}
                    <button
                      onClick={() => {
                        const md = item.mediaType === 'video'
                          ? `<video src="${item.url}" title="${item.altText || item.title}" controls></video>`
                          : `![${item.altText || item.title}](${item.url})`;
                        copyToClipboard(md, item.id, 'md');
                      }}
                      className="text-[#9A9A9A] hover:text-[#F5F5F0] flex items-center gap-1 cursor-pointer"
                      title="Copy Markdown embed tag"
                    >
                      {copiedId === item.id && copiedType === 'md' ? (
                        <Check className="w-3 h-3 text-[#D4AF37]" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>{copiedId === item.id && copiedType === 'md' ? 'Copied' : 'MD'}</span>
                    </button>

                    {/* Edit Metadata */}
                    <button
                      onClick={() => {
                        setIsExternalRegister(false);
                        setEditingItem(item);
                      }}
                      className="text-[#9A9A9A] hover:text-[#D4AF37] cursor-pointer flex items-center gap-1"
                      title="Edit metadata"
                    >
                      <Edit2 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>

                    {/* Safe Delete */}
                    <button
                      onClick={() => handleDelete(item)}
                      className={`cursor-pointer flex items-center gap-1 ${
                        isActiveHero
                          ? 'text-[#9A9A9A]/40 cursor-not-allowed'
                          : 'text-[#9A9A9A] hover:text-[#5C0A0A]'
                      }`}
                      title={isActiveHero ? 'Protected: cannot delete active Hero' : 'Delete media asset'}
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Del</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 5. MEDIA DETAIL DRAWER / MODAL */}
      {detailItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Media Details: ${detailItem.title}`}
          className="fixed inset-0 z-50 bg-[#0A0A0A]/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-[#141414] border border-[#5C0A0A] max-w-4xl w-full p-6 space-y-6 shadow-2xl my-8 relative">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#1A1A1A] pb-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-[#5C0A0A] flex items-center justify-center border border-[#5C0A0A]">
                  {detailItem.mediaType === 'video' ? (
                    <Film className="w-4 h-4 text-[#D4AF37]" />
                  ) : (
                    <ImageIcon className="w-4 h-4 text-[#D4AF37]" />
                  )}
                </div>
                <div>
                  <div className="font-mono text-[10px] text-[#D4AF37] uppercase tracking-wider">
                    MEDIA DETAIL & METADATA
                  </div>
                  <h3 className="font-display text-lg sm:text-xl text-[#F5F5F0] truncate max-w-xl">
                    {detailItem.title}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="text-[#9A9A9A] hover:text-[#F5F5F0] cursor-pointer p-1"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Preview & Technical Data Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Media Preview Player */}
              <div className="lg:col-span-7 space-y-3">
                <div className="aspect-video bg-[#0A0A0A] border border-[#1A1A1A] overflow-hidden flex items-center justify-center relative">
                  {detailItem.mediaType === 'video' || detailItem.url.match(/\.(mp4|webm)($|\?)/i) ? (
                    <video
                      src={detailItem.url}
                      poster={detailItem.posterUrl}
                      controls
                      playsInline
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <img
                      src={detailItem.url}
                      alt={detailItem.altText || detailItem.title}
                      className="w-full h-full object-contain"
                    />
                  )}

                  {isItemActiveHero(detailItem) && (
                    <div className="absolute top-2 left-2 px-2.5 py-1 bg-[#0A0A0A]/95 text-[10px] font-mono text-[#D4AF37] font-bold border border-[#D4AF37] flex items-center gap-1.5 shadow-lg">
                      <Sparkles className="w-3 h-3 text-[#D4AF37]" />
                      <span>LIVE HOMEPAGE HERO</span>
                    </div>
                  )}
                </div>

                {/* Alt Text Display */}
                <div className="p-3 bg-[#0A0A0A] border border-[#1A1A1A] space-y-1">
                  <div className="text-[10px] font-mono text-[#9A9A9A] uppercase">Accessible Alt Text (Screenreader / SEO)</div>
                  <p className="text-xs text-[#F5F5F0] font-serif italic">
                    {detailItem.altText ? `"${detailItem.altText}"` : 'No alt text provided'}
                  </p>
                </div>
              </div>

              {/* Technical Metadata Table (Read-Only) */}
              <div className="lg:col-span-5 space-y-4">
                <div className="p-4 bg-[#0A0A0A] border border-[#1A1A1A] space-y-3">
                  <div className="font-mono text-xs text-[#D4AF37] uppercase font-bold border-b border-[#1A1A1A] pb-2 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Technical Architecture Specs</span>
                  </div>

                  <div className="space-y-2 text-xs font-mono">
                    <div className="flex justify-between py-1 border-b border-[#1A1A1A]/60">
                      <span className="text-[#9A9A9A]">Media Type:</span>
                      <span className="text-[#F5F5F0] uppercase font-bold">{detailItem.mediaType || 'Image'}</span>
                    </div>

                    <div className="flex justify-between py-1 border-b border-[#1A1A1A]/60">
                      <span className="text-[#9A9A9A]">Source:</span>
                      <span className="text-[#D4AF37] font-medium">
                        {detailItem.sourceType === 'storage' ? 'Cloud Storage' : 'External Link'}
                      </span>
                    </div>

                    <div className="flex justify-between py-1 border-b border-[#1A1A1A]/60">
                      <span className="text-[#9A9A9A]">Category:</span>
                      <span className="text-[#F5F5F0]">{detailItem.category || 'General'}</span>
                    </div>

                    <div className="flex justify-between py-1 border-b border-[#1A1A1A]/60">
                      <span className="text-[#9A9A9A]">Market Edition:</span>
                      <span className="text-[#F5F5F0] font-bold">{detailItem.market || 'Both'}</span>
                    </div>

                    <div className="flex justify-between py-1 border-b border-[#1A1A1A]/60">
                      <span className="text-[#9A9A9A]">Status:</span>
                      <span className={detailItem.isActive === false ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                        {detailItem.isActive === false ? 'INACTIVE' : 'ACTIVE'}
                      </span>
                    </div>

                    <div className="flex justify-between py-1 border-b border-[#1A1A1A]/60">
                      <span className="text-[#9A9A9A]">Dimensions:</span>
                      <span className="text-[#F5F5F0]">
                        {detailItem.width && detailItem.height ? `${detailItem.width} × ${detailItem.height} px` : 'Auto / Responsive'}
                      </span>
                    </div>

                    {detailItem.durationSeconds && (
                      <div className="flex justify-between py-1 border-b border-[#1A1A1A]/60">
                        <span className="text-[#9A9A9A]">Duration:</span>
                        <span className="text-[#F5F5F0]">{detailItem.durationSeconds} seconds</span>
                      </div>
                    )}

                    <div className="flex justify-between py-1 border-b border-[#1A1A1A]/60">
                      <span className="text-[#9A9A9A]">File Size:</span>
                      <span className="text-[#F5F5F0]">
                        {formatFileSize(detailItem.sizeBytes) || '—'}
                      </span>
                    </div>

                    {detailItem.mimeType && (
                      <div className="flex justify-between py-1 border-b border-[#1A1A1A]/60">
                        <span className="text-[#9A9A9A]">MIME Type:</span>
                        <span className="text-[#F5F5F0]">{detailItem.mimeType}</span>
                      </div>
                    )}

                    {detailItem.storagePath && (
                      <div className="py-1 border-b border-[#1A1A1A]/60">
                        <span className="text-[#9A9A9A] block mb-0.5">Storage Path:</span>
                        <code className="text-[10px] text-[#D4AF37] break-all block bg-[#141414] p-1.5 border border-[#1A1A1A]">
                          {detailItem.storagePath}
                        </code>
                      </div>
                    )}

                    <div className="flex justify-between py-1 border-b border-[#1A1A1A]/60">
                      <span className="text-[#9A9A9A]">Created:</span>
                      <span className="text-[#F5F5F0]">{formatDate(detailItem.createdAt || detailItem.uploadedAt)}</span>
                    </div>

                    <div className="flex justify-between py-1">
                      <span className="text-[#9A9A9A]">Updated:</span>
                      <span className="text-[#F5F5F0]">{formatDate(detailItem.updatedAt || detailItem.uploadedAt)}</span>
                    </div>
                  </div>
                </div>

                {/* Primary Action Buttons */}
                <div className="space-y-2">
                  {/* Hero Quick Bind */}
                  {onSetHeroMedia && !isItemActiveHero(detailItem) && (
                    <button
                      onClick={() => handleSetAsHero(detailItem)}
                      disabled={detailItem.isActive === false}
                      className="w-full py-2.5 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] text-xs font-mono uppercase flex items-center justify-center gap-2 border border-[#5C0A0A] disabled:opacity-40 cursor-pointer transition-colors shadow-lg"
                    >
                      <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                      <span>Set as Homepage Hero</span>
                    </button>
                  )}

                  {/* Copy Buttons Strip */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => copyToClipboard(detailItem.url, detailItem.id, 'url')}
                      className="px-3 py-2 bg-[#0A0A0A] hover:bg-[#1A1A1A] text-[#D4AF37] text-xs font-mono uppercase flex items-center justify-center gap-1.5 border border-[#1A1A1A] cursor-pointer"
                    >
                      {copiedId === detailItem.id && copiedType === 'url' ? (
                        <Check className="w-3.5 h-3.5 text-[#D4AF37]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedId === detailItem.id && copiedType === 'url' ? 'Copied URL' : 'Copy URL'}</span>
                    </button>

                    <button
                      onClick={() => {
                        const md = detailItem.mediaType === 'video'
                          ? `<video src="${detailItem.url}" title="${detailItem.altText || detailItem.title}" controls></video>`
                          : `![${detailItem.altText || detailItem.title}](${detailItem.url})`;
                        copyToClipboard(md, detailItem.id, 'md');
                      }}
                      className="px-3 py-2 bg-[#0A0A0A] hover:bg-[#1A1A1A] text-[#F5F5F0] text-xs font-mono uppercase flex items-center justify-center gap-1.5 border border-[#1A1A1A] cursor-pointer"
                    >
                      {copiedId === detailItem.id && copiedType === 'md' ? (
                        <Check className="w-3.5 h-3.5 text-[#D4AF37]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedId === detailItem.id && copiedType === 'md' ? 'Copied MD' : 'Copy Markdown'}</span>
                    </button>
                  </div>

                  {detailItem.storagePath && (
                    <button
                      onClick={() => copyToClipboard(detailItem.storagePath || '', detailItem.id, 'path')}
                      className="w-full px-3 py-1.5 bg-[#0A0A0A] hover:bg-[#1A1A1A] text-[#9A9A9A] hover:text-[#F5F5F0] text-[11px] font-mono uppercase flex items-center justify-center gap-1.5 border border-[#1A1A1A] cursor-pointer"
                    >
                      {copiedId === detailItem.id && copiedType === 'path' ? (
                        <Check className="w-3 h-3 text-[#D4AF37]" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>{copiedId === detailItem.id && copiedType === 'path' ? 'Copied Storage Path' : 'Copy Storage Path'}</span>
                    </button>
                  )}

                  {/* Secondary Management Controls */}
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#1A1A1A]">
                    <button
                      onClick={() => {
                        setEditingItem(detailItem);
                        setIsExternalRegister(false);
                      }}
                      className="py-2 bg-[#0A0A0A] hover:bg-[#1A1A1A] text-[#F5F5F0] text-xs font-mono uppercase flex items-center justify-center gap-1 border border-[#1A1A1A] cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>Edit</span>
                    </button>

                    {detailItem.sourceType === 'storage' ? (
                      <button
                        onClick={() => {
                          setReplaceTargetItem(detailItem);
                          setReplaceFile(null);
                          setReplacePreviewUrl(null);
                        }}
                        className="py-2 bg-[#0A0A0A] hover:bg-[#1A1A1A] text-[#D4AF37] text-xs font-mono uppercase flex items-center justify-center gap-1 border border-[#1A1A1A] cursor-pointer"
                        title="Replace Binary file safely"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Replace</span>
                      </button>
                    ) : (
                      <a
                        href={detailItem.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2 bg-[#0A0A0A] hover:bg-[#1A1A1A] text-[#9A9A9A] hover:text-[#D4AF37] text-xs font-mono uppercase flex items-center justify-center gap-1 border border-[#1A1A1A] text-center"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open</span>
                      </a>
                    )}

                    <button
                      onClick={() => handleDelete(detailItem)}
                      className={`py-2 bg-[#0A0A0A] text-xs font-mono uppercase flex items-center justify-center gap-1 border border-[#1A1A1A] cursor-pointer ${
                        isItemActiveHero(detailItem)
                          ? 'text-[#9A9A9A]/40 cursor-not-allowed'
                          : 'text-[#9A9A9A] hover:text-[#5C0A0A] hover:border-[#5C0A0A]'
                      }`}
                      title={isItemActiveHero(detailItem) ? 'Active Hero is protected from deletion' : 'Delete asset'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. UPLOAD MODAL */}
      {isUploadModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Upload Media File to Cloud Storage"
          className="fixed inset-0 z-50 bg-[#0A0A0A]/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-[#141414] border border-[#5C0A0A] max-w-2xl w-full p-6 space-y-5 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-[#1A1A1A] pb-3">
              <div className="flex items-center gap-2">
                <Cloud className="w-5 h-5 text-[#D4AF37]" />
                <span className="font-mono text-sm text-[#F5F5F0] uppercase font-bold tracking-wider">
                  UPLOAD TO CLOUD STORAGE
                </span>
              </div>
              <button
                type="button"
                onClick={cancelUpload}
                disabled={isUploading}
                className="text-[#9A9A9A] hover:text-[#F5F5F0] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drag & Drop Zone */}
            {!selectedFile ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                    handleFileSelect(e.dataTransfer.files[0]);
                  }
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed p-8 text-center cursor-pointer transition-colors flex flex-col items-center justify-center gap-3 ${
                  isDragging
                    ? 'border-[#D4AF37] bg-[#5C0A0A]/10'
                    : 'border-[#3D0707] hover:border-[#5C0A0A] bg-[#0A0A0A]'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      handleFileSelect(e.target.files[0]);
                    }
                  }}
                />
                <div className="w-12 h-12 rounded-full bg-[#1A1A1A] flex items-center justify-center border border-[#3D0707]">
                  <Upload className="w-6 h-6 text-[#D4AF37]" />
                </div>
                <div className="space-y-1">
                  <div className="text-sm font-medium text-[#F5F5F0]">
                    Click or drag & drop image or video here
                  </div>
                  <div className="text-[11px] font-mono text-[#9A9A9A]">
                    Images: JPG, PNG, WebP (Max 10 MB) · Videos: MP4, WebM (Max 150 MB)
                  </div>
                </div>
              </div>
            ) : (
              /* Pre-Upload Inspection & Metadata Form */
              <form onSubmit={handleExecuteUpload} className="space-y-4">
                {/* Local Instant Media Preview */}
                <div className="p-4 bg-[#0A0A0A] border border-[#1A1A1A] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] text-[#D4AF37] uppercase font-bold flex items-center gap-1.5">
                      {uploadMediaType === 'video' ? <Film className="w-3.5 h-3.5" /> : <ImageIcon className="w-3.5 h-3.5" />}
                      Local Preview & Client-Side Extraction
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFile(null);
                        setFilePreviewUrl(null);
                      }}
                      className="text-[10px] font-mono text-[#9A9A9A] hover:text-[#5C0A0A] cursor-pointer"
                    >
                      Change File
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 items-start">
                    <div className="w-full sm:w-48 h-32 bg-[#141414] border border-[#1A1A1A] flex items-center justify-center overflow-hidden flex-shrink-0">
                      {uploadMediaType === 'video' ? (
                        <video
                          src={filePreviewUrl || ''}
                          muted
                          controls
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <img
                          src={filePreviewUrl || ''}
                          alt="Local Upload Preview"
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>

                    <div className="space-y-1.5 text-[11px] font-mono text-[#9A9A9A] flex-1">
                      <div><span className="text-[#F5F5F0]">File:</span> {selectedFile.name}</div>
                      <div><span className="text-[#F5F5F0]">Type:</span> {selectedFile.type} ({uploadMediaType.toUpperCase()})</div>
                      <div><span className="text-[#F5F5F0]">Size:</span> {formatFileSize(selectedFile.size)}</div>
                      {uploadWidth && uploadHeight && (
                        <div><span className="text-[#F5F5F0]">Dimensions:</span> {uploadWidth} × {uploadHeight} px</div>
                      )}
                      {uploadDuration !== null && (
                        <div><span className="text-[#F5F5F0]">Duration:</span> {uploadDuration} seconds</div>
                      )}
                      <div className="text-[#D4AF37] pt-1">
                        Storage Target: <code className="text-[#F5F5F0]">media/{uploadCategory.toLowerCase()}/...</code>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Metadata Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">
                      Asset Title <span className="text-[#5C0A0A]">*</span>
                    </label>
                    <input
                      type="text"
                      value={uploadTitle}
                      onChange={(e) => setUploadTitle(e.target.value)}
                      required
                      placeholder="Velvet Blazer Editorial Noir"
                      className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] focus:border-[#5C0A0A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">
                      Category
                    </label>
                    <select
                      value={uploadCategory}
                      onChange={(e) => setUploadCategory(e.target.value)}
                      className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] focus:border-[#5C0A0A] focus:outline-none cursor-pointer"
                    >
                      <option value="HERO">HERO</option>
                      <option value="FASHION">FASHION</option>
                      <option value="BEAUTY">BEAUTY</option>
                      <option value="INTERIORS">INTERIORS</option>
                      <option value="THRIFT">THRIFT</option>
                      <option value="COMMERCE">COMMERCE</option>
                      <option value="JOURNAL">JOURNAL</option>
                      <option value="GENERAL">GENERAL</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">
                      Target Market
                    </label>
                    <select
                      value={uploadMarket}
                      onChange={(e) => setUploadMarket(e.target.value as MarketType)}
                      className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] focus:border-[#5C0A0A] focus:outline-none cursor-pointer"
                    >
                      <option value="Both">Both (US & UK)</option>
                      <option value="US">US Edition</option>
                      <option value="UK">UK Edition</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">
                      Accessible Alt Text (Screenreader / SEO)
                    </label>
                    <input
                      type="text"
                      value={uploadAltText}
                      onChange={(e) => setUploadAltText(e.target.value)}
                      placeholder="Model in double-breasted velvet coat against stone shadows"
                      className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] focus:border-[#5C0A0A] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Progress Bar */}
                {isUploading && uploadProgress !== null && (
                  <div className="space-y-1.5 p-3 bg-[#0A0A0A] border border-[#3D0707]">
                    <div className="flex justify-between text-[10px] font-mono text-[#F5F5F0]">
                      <span>
                        {uploadProgress >= 100
                          ? 'Finalisation de l’enregistrement...'
                          : uploadProgress > 0
                          ? `Enregistrement du média (${uploadProgress}%)...`
                          : 'Connexion au stockage média...'}
                      </span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#1A1A1A] overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#5C0A0A] to-[#D4AF37] transition-all duration-300"
                        style={{ width: `${Math.max(uploadProgress, 8)}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex justify-end gap-2 pt-3 border-t border-[#1A1A1A]">
                  <button
                    type="button"
                    onClick={cancelUpload}
                    disabled={isUploading}
                    className="px-4 py-2 bg-[#0A0A0A] text-xs font-mono uppercase text-[#9A9A9A] hover:text-[#F5F5F0] disabled:opacity-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isUploading}
                    className="px-5 py-2 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] text-xs font-mono uppercase border border-[#5C0A0A] flex items-center gap-2 disabled:opacity-50 cursor-pointer shadow-lg"
                  >
                    <Cloud className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>{isUploading ? `Uploading (${uploadProgress}%)...` : 'Confirm & Upload'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 7. REPLACE BINARY MODAL */}
      {replaceTargetItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Replace Media Binary"
          className="fixed inset-0 z-50 bg-[#0A0A0A]/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-[#141414] border border-[#5C0A0A] max-w-xl w-full p-6 space-y-5 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-[#1A1A1A] pb-3">
              <div className="flex items-center gap-2">
                <RefreshCw className="w-5 h-5 text-[#D4AF37]" />
                <div>
                  <span className="font-mono text-sm text-[#F5F5F0] uppercase font-bold">
                    REPLACE ASSET BINARY
                  </span>
                  <div className="text-[10px] font-mono text-[#9A9A9A] truncate max-w-sm">
                    {replaceTargetItem.title}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={cancelReplace}
                disabled={isReplacing}
                className="text-[#9A9A9A] hover:text-[#F5F5F0] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="font-mono text-xs text-[#9A9A9A]">
              Safe replacement uploads the new binary first, updates metadata in Firestore, and only deletes the old Cloud Storage binary after verification.
            </p>

            {!replaceFile ? (
              <div
                onClick={() => replaceFileInputRef.current?.click()}
                className="border-2 border-dashed border-[#3D0707] hover:border-[#5C0A0A] bg-[#0A0A0A] p-6 text-center cursor-pointer space-y-2"
              >
                <input
                  ref={replaceFileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      handleReplaceFileSelect(e.target.files[0]);
                    }
                  }}
                />
                <Upload className="w-6 h-6 text-[#D4AF37] mx-auto" />
                <div className="text-xs text-[#F5F5F0]">Select replacement file</div>
                <div className="text-[10px] font-mono text-[#9A9A9A]">
                  JPG, PNG, WebP (Max 10 MB) · MP4, WebM (Max 150 MB)
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-3 bg-[#0A0A0A] border border-[#1A1A1A] flex items-center gap-4">
                  <div className="w-20 h-20 bg-[#141414] border border-[#1A1A1A] flex items-center justify-center overflow-hidden flex-shrink-0">
                    {replaceMediaType === 'video' ? (
                      <video src={replacePreviewUrl || ''} className="w-full h-full object-cover" />
                    ) : (
                      <img src={replacePreviewUrl || ''} alt="Replacement Preview" className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div className="text-xs font-mono text-[#9A9A9A] space-y-1">
                    <div><span className="text-[#F5F5F0]">New File:</span> {replaceFile.name}</div>
                    <div><span className="text-[#F5F5F0]">Size:</span> {formatFileSize(replaceFile.size)}</div>
                    {replaceWidth && replaceHeight && (
                      <div><span className="text-[#F5F5F0]">Dimensions:</span> {replaceWidth} × {replaceHeight} px</div>
                    )}
                  </div>
                </div>

                {isReplacing && replaceProgress !== null && (
                  <div className="space-y-1.5 p-3 bg-[#0A0A0A] border border-[#3D0707]">
                    <div className="flex justify-between text-[10px] font-mono text-[#F5F5F0]">
                      <span>Replacing binary in Cloud Storage...</span>
                      <span>{replaceProgress}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#1A1A1A] overflow-hidden">
                      <div
                        className="h-full bg-[#D4AF37] transition-all duration-300"
                        style={{ width: `${replaceProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2 border-t border-[#1A1A1A]">
                  <button
                    type="button"
                    onClick={cancelReplace}
                    disabled={isReplacing}
                    className="px-4 py-2 bg-[#0A0A0A] text-xs font-mono uppercase text-[#9A9A9A]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleExecuteReplace}
                    disabled={isReplacing}
                    className="px-5 py-2 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] text-xs font-mono uppercase border border-[#5C0A0A] cursor-pointer flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>{isReplacing ? `Replacing (${replaceProgress}%)...` : 'Confirm Replacement'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 8. EDIT / EXTERNAL MEDIA METADATA MODAL */}
      {editingItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isExternalRegister ? 'Register External Media Link' : `Edit Media Metadata: ${editingItem.title}`}
          className="fixed inset-0 z-50 bg-[#0A0A0A]/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
        >
          <form
            onSubmit={handleSaveMetadata}
            className="bg-[#141414] border border-[#5C0A0A] max-w-2xl w-full p-6 space-y-4 shadow-2xl my-8"
          >
            <div className="flex items-center justify-between border-b border-[#1A1A1A] pb-3">
              <span className="font-mono text-xs text-[#D4AF37] uppercase font-bold flex items-center gap-2">
                <Edit2 className="w-4 h-4" />
                <span>{isExternalRegister ? 'Register External Media Link' : `Edit Media Metadata: ${editingItem.title}`}</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setEditingItem(null);
                  setIsExternalRegister(false);
                }}
                className="text-[#9A9A9A] hover:text-[#F5F5F0] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">
                  Public URL <span className="text-[#5C0A0A]">*</span>
                </label>
                <input
                  type="url"
                  value={editingItem.url}
                  onChange={(e) => setEditingItem({ ...editingItem, url: e.target.value })}
                  placeholder="https://..."
                  required
                  disabled={editingItem.sourceType === 'storage'}
                  className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] focus:border-[#5C0A0A] focus:outline-none disabled:opacity-60"
                />
                {editingItem.sourceType === 'storage' && (
                  <p className="text-[10px] font-mono text-[#9A9A9A] mt-1">
                    Cloud Storage URLs are immutable. Use "Replace Asset Binary" to update the file.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">
                  Asset Title <span className="text-[#5C0A0A]">*</span>
                </label>
                <input
                  type="text"
                  value={editingItem.title}
                  onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                  required
                  className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] focus:border-[#5C0A0A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">
                  Category
                </label>
                <select
                  value={editingItem.category || 'FASHION'}
                  onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                  className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] focus:border-[#5C0A0A] focus:outline-none cursor-pointer"
                >
                  <option value="HERO">HERO</option>
                  <option value="FASHION">FASHION</option>
                  <option value="BEAUTY">BEAUTY</option>
                  <option value="INTERIORS">INTERIORS</option>
                  <option value="THRIFT">THRIFT</option>
                  <option value="COMMERCE">COMMERCE</option>
                  <option value="JOURNAL">JOURNAL</option>
                  <option value="GENERAL">GENERAL</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">
                  Market Edition
                </label>
                <select
                  value={editingItem.market || 'Both'}
                  onChange={(e) => setEditingItem({ ...editingItem, market: e.target.value as MarketType })}
                  className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] focus:border-[#5C0A0A] focus:outline-none cursor-pointer"
                >
                  <option value="Both">Both (US & UK)</option>
                  <option value="US">US Edition</option>
                  <option value="UK">UK Edition</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">
                  Active Status
                </label>
                <select
                  value={editingItem.isActive !== false ? 'true' : 'false'}
                  onChange={(e) => setEditingItem({ ...editingItem, isActive: e.target.value === 'true' })}
                  className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] focus:border-[#5C0A0A] focus:outline-none cursor-pointer"
                >
                  <option value="true">Active (Published)</option>
                  <option value="false">Inactive (Archived)</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">
                  Accessible Alt Text (Screenreader / SEO)
                </label>
                <input
                  type="text"
                  value={editingItem.altText || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, altText: e.target.value })}
                  placeholder="Atmospheric visual description for accessibility"
                  className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] focus:border-[#5C0A0A] focus:outline-none"
                />
              </div>
            </div>

            {/* Read-Only Technical Architecture Info */}
            <div className="p-3 bg-[#0A0A0A] border border-[#1A1A1A] text-[10px] font-mono text-[#9A9A9A] space-y-1">
              <div><span className="text-[#F5F5F0]">Architecture Rule:</span> Technical values (size, width, height, duration, storage path) are derived from the physical binary and cannot be manually modified.</div>
              {editingItem.storagePath && (
                <div>Storage Path: <code className="text-[#D4AF37]">{editingItem.storagePath}</code></div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#1A1A1A]">
              <button
                type="button"
                onClick={() => {
                  setEditingItem(null);
                  setIsExternalRegister(false);
                }}
                className="px-4 py-2 bg-[#0A0A0A] text-xs font-mono uppercase text-[#9A9A9A] hover:text-[#F5F5F0] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingMetadata}
                className="px-5 py-2 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] text-xs font-mono uppercase border border-[#5C0A0A] flex items-center gap-1.5 cursor-pointer shadow-lg"
              >
                <Check className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>{savingMetadata ? 'Saving...' : 'Save Metadata'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 9. HERO PICKER MODAL */}
      {showHeroPickerModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Select Homepage Hero Asset"
          className="fixed inset-0 z-50 bg-[#0A0A0A]/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-[#141414] border border-[#5C0A0A] max-w-4xl w-full p-6 space-y-5 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-[#1A1A1A] pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#D4AF37]" />
                <span className="font-mono text-sm text-[#F5F5F0] uppercase font-bold tracking-wider">
                  SELECT HOMEPAGE HERO ASSET
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowHeroPickerModal(false)}
                className="text-[#9A9A9A] hover:text-[#F5F5F0] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 flex-wrap">
              <p className="font-mono text-xs text-[#9A9A9A]">
                Choose any active chiaroscuro image or cinematic video from your media archive, or paste a new URL directly.
              </p>
              <button
                type="button"
                onClick={() => {
                  setShowHeroPickerModal(false);
                  openDirectLinkModal('HERO');
                }}
                className="px-3 py-1 bg-[#1A1A1A] hover:bg-[#252525] text-[#D4AF37] border border-[#D4AF37]/50 text-[11px] font-mono uppercase flex items-center gap-1.5 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>OR PASTE NEW URL DIRECTLY</span>
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 p-1">
              {media
                .filter((item) => item.isActive !== false)
                .map((item) => {
                  const isCurrent = isItemActiveHero(item);
                  const isVid = item.mediaType === 'video' || item.url.match(/\.(mp4|webm)($|\?)/i) !== null;

                  return (
                    <div
                      key={item.id}
                      onClick={() => handleSetAsHero(item)}
                      className={`p-2.5 bg-[#0A0A0A] border cursor-pointer transition-all flex flex-col justify-between group ${
                        isCurrent
                          ? 'border-[#D4AF37] ring-1 ring-[#D4AF37]'
                          : 'border-[#1A1A1A] hover:border-[#5C0A0A]'
                      }`}
                    >
                      <div className="aspect-video bg-[#141414] overflow-hidden relative mb-2">
                        {isVid ? (
                          <video
                            src={item.url}
                            poster={item.posterUrl}
                            muted
                            playsInline
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <img
                            src={item.url}
                            alt={item.altText || item.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        )}

                        <div className="absolute top-1 left-1 flex gap-1">
                          {isCurrent && (
                            <span className="px-1.5 py-0.5 bg-[#0A0A0A]/95 text-[8px] font-mono text-[#D4AF37] font-bold border border-[#D4AF37]">
                              CURRENT HERO
                            </span>
                          )}
                          {isVid && (
                            <span className="px-1.5 py-0.5 bg-[#5C0A0A]/90 text-[8px] font-mono text-[#F5F5F0]">
                              VIDEO
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="text-xs font-medium text-[#F5F5F0] truncate">{item.title}</div>
                        <div className="text-[10px] font-mono text-[#9A9A9A] flex justify-between">
                          <span>{item.category}</span>
                          <span className="text-[#D4AF37]">{item.market || 'Both'}</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        className={`w-full mt-2 py-1 text-[10px] font-mono uppercase flex items-center justify-center gap-1 border cursor-pointer ${
                          isCurrent
                            ? 'bg-[#0A0A0A] text-[#D4AF37] border-[#D4AF37] font-bold'
                            : 'bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] border-[#5C0A0A]'
                        }`}
                      >
                        <Check className="w-3 h-3" />
                        <span>{isCurrent ? 'Active Hero' : 'Choose Hero'}</span>
                      </button>
                    </div>
                  );
                })}
            </div>

            <div className="flex justify-end pt-3 border-t border-[#1A1A1A]">
              <button
                type="button"
                onClick={() => setShowHeroPickerModal(false)}
                className="px-4 py-2 bg-[#0A0A0A] text-xs font-mono uppercase text-[#9A9A9A] hover:text-[#F5F5F0]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 10. DIRECT LINK IMPORT & INSTANT HERO MODAL (TELEVERSER PAR LIEN) */}
      {isDirectLinkModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Direct Link Media Importer"
          className="fixed inset-0 z-50 bg-[#0A0A0A]/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-[#141414] border border-[#5C0A0A] max-w-2xl w-full p-6 space-y-5 shadow-2xl my-8">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#1A1A1A] pb-3">
              <div className="flex items-center gap-2">
                <LinkIcon className="w-5 h-5 text-[#D4AF37]" />
                <span className="font-mono text-sm text-[#F5F5F0] uppercase font-bold tracking-wider">
                  TELEVERSER PAR LIEN / IMPORT VIA DIRECT URL
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsDirectLinkModalOpen(false)}
                className="text-[#9A9A9A] hover:text-[#F5F5F0] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="font-mono text-xs text-[#9A9A9A]">
              Paste any public image or video link (Unsplash, Cloudinary, AWS S3, Pinterest, CDN, or custom host). You can instantly set it as the Homepage Hero or archive it in the media library.
            </p>

            {/* URL Input Box */}
            <div className="space-y-2">
              <label className="block text-[10px] font-mono text-[#D4AF37] uppercase font-bold">
                Image or Video Public URL *
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={directLinkUrl}
                  onChange={(e) => handleDirectLinkUrlChange(e.target.value)}
                  placeholder="https://images.unsplash.com/... or https://domain.com/photo.jpg"
                  className="flex-1 bg-[#0A0A0A] border border-[#3D0707] px-3.5 py-2.5 text-xs text-[#F5F5F0] focus:border-[#D4AF37] focus:outline-none font-mono"
                  autoFocus
                />
                {directLinkUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setDirectLinkUrl('');
                      setDirectLinkStatus('idle');
                      setDirectLinkDimensions({ width: null, height: null });
                    }}
                    className="px-3 bg-[#1A1A1A] hover:bg-[#252525] text-[#9A9A9A] text-xs font-mono"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Live Visual Preview Container */}
            {directLinkUrl && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="text-[#9A9A9A] uppercase">Live Preview & Asset Inspection:</span>
                  <div className="flex items-center gap-2">
                    {directLinkStatus === 'validating' && (
                      <span className="text-[#D4AF37] flex items-center gap-1">
                        <RefreshCw className="w-3 h-3 animate-spin" /> Testing link...
                      </span>
                    )}
                    {directLinkStatus === 'valid' && (
                      <span className="text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Valid Media Link
                      </span>
                    )}
                    {directLinkDimensions.width && (
                      <span className="text-[#9A9A9A] bg-[#0A0A0A] px-2 py-0.5 border border-[#1A1A1A]">
                        {directLinkDimensions.width} × {directLinkDimensions.height} px
                      </span>
                    )}
                    <span className="text-[#D4AF37] bg-[#5C0A0A]/40 px-2 py-0.5 border border-[#5C0A0A] uppercase">
                      {directLinkMediaType}
                    </span>
                  </div>
                </div>

                <div className="aspect-[16/9] bg-[#0A0A0A] border border-[#1A1A1A] relative overflow-hidden flex items-center justify-center">
                  {directLinkMediaType === 'video' ? (
                    <video
                      src={directLinkUrl}
                      controls
                      autoPlay
                      muted
                      loop
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <img
                      src={directLinkUrl}
                      alt={directLinkTitle || 'Preview'}
                      className="w-full h-full object-cover object-center"
                      onError={() => setDirectLinkStatus('error')}
                    />
                  )}
                </div>
              </div>
            )}

            {/* Metadata Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">
                  Asset Title *
                </label>
                <input
                  type="text"
                  value={directLinkTitle}
                  onChange={(e) => setDirectLinkTitle(e.target.value)}
                  placeholder="e.g. Hero Editorial Noir - Dark Romantic"
                  className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] focus:border-[#5C0A0A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">
                  Editorial Category
                </label>
                <select
                  value={directLinkCategory}
                  onChange={(e) => setDirectLinkCategory(e.target.value)}
                  className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] focus:border-[#5C0A0A] focus:outline-none cursor-pointer"
                >
                  <option value="HERO">HERO (Homepage Lead)</option>
                  <option value="FASHION">FASHION (Vamp Romantic / Tailoring)</option>
                  <option value="BEAUTY">BEAUTY (Dark Lips / Burgundy)</option>
                  <option value="INTERIORS">INTERIORS (Gothic Candlelight)</option>
                  <option value="THRIFT">THRIFT (Vintage Luxury)</option>
                  <option value="COMMERCE">COMMERCE (Editorial Drops)</option>
                  <option value="JOURNAL">JOURNAL (Dispatches)</option>
                  <option value="GENERAL">GENERAL</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">
                  Market Target
                </label>
                <select
                  value={directLinkMarket}
                  onChange={(e) => setDirectLinkMarket(e.target.value as MarketType)}
                  className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] focus:border-[#5C0A0A] focus:outline-none cursor-pointer"
                >
                  <option value="Both">Both (US & UK Global)</option>
                  <option value="US">US Exclusive</option>
                  <option value="UK">UK Exclusive</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">
                  Media Type
                </label>
                <select
                  value={directLinkMediaType}
                  onChange={(e) => setDirectLinkMediaType(e.target.value as MediaType)}
                  className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] focus:border-[#5C0A0A] focus:outline-none cursor-pointer"
                >
                  <option value="image">Still Image (JPEG, PNG, WEBP)</option>
                  <option value="video">Cinematic Video (MP4, WEBM)</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">
                  Alt Text (SEO & Accessibility)
                </label>
                <input
                  type="text"
                  value={directLinkAltText}
                  onChange={(e) => setDirectLinkAltText(e.target.value)}
                  placeholder="Atmospheric visual description for accessibility"
                  className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] focus:border-[#5C0A0A] focus:outline-none"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-[#1A1A1A]">
              <button
                type="button"
                onClick={() => setIsDirectLinkModalOpen(false)}
                className="w-full sm:w-auto px-4 py-2.5 bg-[#0A0A0A] text-xs font-mono uppercase text-[#9A9A9A] hover:text-[#F5F5F0] cursor-pointer"
              >
                Cancel
              </button>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  disabled={directLinkSaving || !directLinkUrl.trim()}
                  onClick={() => handleExecuteDirectLinkSave(false)}
                  className="flex-1 sm:flex-initial px-4 py-2.5 bg-[#1A1A1A] hover:bg-[#252525] text-[#F5F5F0] text-xs font-mono uppercase border border-[#1A1A1A] flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{directLinkSaving ? 'Saving...' : 'Add to Archive'}</span>
                </button>

                <button
                  type="button"
                  disabled={directLinkSaving || !directLinkUrl.trim()}
                  onClick={() => handleExecuteDirectLinkSave(true)}
                  className="flex-1 sm:flex-initial px-5 py-2.5 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] text-xs font-mono uppercase border border-[#D4AF37] flex items-center justify-center gap-1.5 cursor-pointer shadow-lg disabled:opacity-50 font-bold"
                >
                  <Zap className="w-4 h-4 text-[#D4AF37]" />
                  <span>{directLinkSaving ? 'Activating...' : 'SET AS HOMEPAGE HERO DIRECTLY'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
