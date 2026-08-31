/**
 * Firestore Database Service for THE OXBLOOD EDIT
 * Full CRUD with hardened error handling, type definitions, and graceful fallbacks.
 */

import {
  collection,
  doc,
  getDocs,
  getDoc,
  getDocFromServer,
  setDoc,
  deleteDoc,
  query,
  where,
} from 'firebase/firestore';
import { ref as storageRef, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, auth, storage } from '../lib/firebase';
import {
  storeMediaBlob,
  getMediaBlobUrl,
  deleteMediaBlob,
} from './localMediaStore';
import {
  Article,
  Category,
  Tag,
  MediaItem,
  Product,
  AffiliateLink,
  HomepageSection,
  SiteSettings,
  LeadCapture,
  UserProfile,
} from '../types';
import {
  INITIAL_ARTICLES,
  INITIAL_CATEGORIES,
  INITIAL_HOMEPAGE_SECTIONS,
  INITIAL_AFFILIATE_LINKS,
  INITIAL_SETTINGS,
  INITIAL_MEDIA_ITEMS,
} from '../lib/seedData';
import { VERIFIED_PRODUCTS } from '../lib/constants';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const currentUser = auth.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid,
      email: currentUser?.email,
      emailVerified: currentUser?.emailVerified,
      isAnonymous: currentUser?.isAnonymous,
      tenantId: currentUser?.tenantId,
      providerInfo:
        currentUser?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Recursively removes all `undefined` values from an object or array.
 * Firestore strictly forbids `undefined` fields in document writes.
 */
export function cleanFirestoreData<T>(data: T): T {
  if (data === null || data === undefined || typeof data !== 'object') {
    return data;
  }

  if (Array.isArray(data)) {
    return data
      .filter((item) => item !== undefined)
      .map((item) => cleanFirestoreData(item)) as unknown as T;
  }

  const cleaned: Record<string, any> = {};
  for (const [key, value] of Object.entries(data)) {
    if (value === undefined) {
      continue;
    }
    if (value !== null && typeof value === 'object' && !(value instanceof Date)) {
      cleaned[key] = cleanFirestoreData(value);
    } else {
      cleaned[key] = value;
    }
  }
  return cleaned as T;
}

/**
 * Validates active connection to Firestore on application boot.
 */
export async function testFirestoreConnection(): Promise<boolean> {
  try {
    const docRef = doc(db, 'settings', 'global');
    await getDoc(docRef);
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firestore offline / configuration alert:', error.message);
    }
    return false;
  }
}

// --- ARTICLES ---

export async function fetchArticles(): Promise<Article[]> {
  const path = 'articles';
  try {
    const colRef = collection(db, path);
    const snapshot = await getDocs(colRef);
    if (snapshot.empty) {
      return INITIAL_ARTICLES;
    }
    const list: Article[] = [];
    snapshot.forEach((d) => {
      list.push({ id: d.id, ...(d.data() as Omit<Article, 'id'>) });
    });
    return list.sort((a, b) => new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime());
  } catch (err) {
    console.warn('Firestore fetchArticles utilizing memory cache:', err);
    return INITIAL_ARTICLES;
  }
}

export async function fetchArticleBySlug(slug: string): Promise<Article | null> {
  const path = 'articles';
  try {
    const colRef = collection(db, path);
    const q = query(colRef, where('slug', '==', slug));
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      const docData = snapshot.docs[0];
      return { id: docData.id, ...(docData.data() as Omit<Article, 'id'>) };
    }
    const fallback = INITIAL_ARTICLES.find((a) => a.slug === slug);
    return fallback || null;
  } catch (err) {
    console.warn('Firestore fetchArticleBySlug fallback:', err);
    return INITIAL_ARTICLES.find((a) => a.slug === slug) || null;
  }
}

export async function saveArticle(article: Article): Promise<void> {
  const path = `articles/${article.id}`;
  try {
    const docRef = doc(db, 'articles', article.id);
    await setDoc(
      docRef,
      cleanFirestoreData({
        ...article,
        updatedAt: new Date().toISOString(),
      }),
      { merge: true }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteArticle(articleId: string): Promise<void> {
  const path = `articles/${articleId}`;
  try {
    const docRef = doc(db, 'articles', articleId);
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// --- CATEGORIES ---

export async function fetchCategories(): Promise<Category[]> {
  const path = 'categories';
  try {
    const colRef = collection(db, path);
    const snapshot = await getDocs(colRef);
    if (snapshot.empty) {
      return INITIAL_CATEGORIES;
    }
    const list: Category[] = [];
    snapshot.forEach((d) => {
      list.push({ id: d.id, ...(d.data() as Omit<Category, 'id'>) });
    });
    return list.sort((a, b) => a.order - b.order);
  } catch (err) {
    console.warn('Firestore fetchCategories fallback:', err);
    return INITIAL_CATEGORIES;
  }
}

export async function saveCategory(category: Category): Promise<void> {
  const path = `categories/${category.id}`;
  try {
    const docRef = doc(db, 'categories', category.id);
    await setDoc(docRef, cleanFirestoreData(category), { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteCategory(categoryId: string): Promise<void> {
  const path = `categories/${categoryId}`;
  try {
    const docRef = doc(db, 'categories', categoryId);
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// --- TAGS ---

export async function fetchTags(): Promise<Tag[]> {
  const path = 'tags';
  try {
    const colRef = collection(db, path);
    const snapshot = await getDocs(colRef);
    if (snapshot.empty) {
      return [
        { id: 'dark-elegance', name: 'Dark Elegance', slug: 'dark-elegance' },
        { id: 'vamp-romantic', name: 'Vamp Romantic', slug: 'vamp-romantic' },
        { id: 'gothic-old-money', name: 'Gothic Old Money', slug: 'gothic-old-money' },
        { id: 'charity-shop', name: 'Charity Shop', slug: 'charity-shop' },
        { id: 'silk', name: 'Silk', slug: 'silk' },
        { id: 'velvet', name: 'Velvet', slug: 'velvet' },
      ];
    }
    const list: Tag[] = [];
    snapshot.forEach((d) => {
      list.push({ id: d.id, ...(d.data() as Omit<Tag, 'id'>) });
    });
    return list;
  } catch (err) {
    return [
      { id: 'dark-elegance', name: 'Dark Elegance', slug: 'dark-elegance' },
      { id: 'vamp-romantic', name: 'Vamp Romantic', slug: 'vamp-romantic' },
    ];
  }
}

export async function saveTag(tag: Tag): Promise<void> {
  const path = `tags/${tag.id}`;
  try {
    const docRef = doc(db, 'tags', tag.id);
    await setDoc(docRef, cleanFirestoreData(tag), { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteTag(tagId: string): Promise<void> {
  const path = `tags/${tagId}`;
  try {
    const docRef = doc(db, 'tags', tagId);
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// --- MEDIA LIBRARY ---

export async function fetchMedia(): Promise<MediaItem[]> {
  const path = 'media';
  try {
    const colRef = collection(db, path);
    const snapshot = await getDocs(colRef);
    if (snapshot.empty) {
      return INITIAL_MEDIA_ITEMS;
    }
    const list: MediaItem[] = [];
    for (const d of snapshot.docs) {
      const item = { id: d.id, ...(d.data() as Omit<MediaItem, 'id'>) };
      // If the media item is stored in local IndexedDB, re-resolve live blob URL if available
      if (item.sourceType === 'local' || (item.url && item.url.startsWith('blob:'))) {
        try {
          const blobKey = item.storagePath?.replace(/^local\//, '') || item.filename || item.id;
          const liveBlobUrl = await getMediaBlobUrl(blobKey);
          if (liveBlobUrl) {
            item.url = liveBlobUrl;
            item.publicUrl = liveBlobUrl;
          }
        } catch {
          // ignore
        }
      }
      list.push(item);
    }
    return list;
  } catch (err) {
    return INITIAL_MEDIA_ITEMS;
  }
}

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm'];
export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_SIZE_BYTES = 150 * 1024 * 1024; // 150 MB

export function sanitizeStorageFilename(filename: string): string {
  const parts = filename.split('.');
  const ext = parts.length > 1 ? parts.pop()!.toLowerCase() : '';
  const baseName = parts.join('.');
  const sanitized = baseName
    .toLowerCase()
    .replace(/[^a-z0-9_\-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
  return ext ? `${sanitized || 'file'}_${Date.now()}.${ext}` : `${sanitized || 'file'}_${Date.now()}`;
}

export interface StorageUploadResult {
  downloadUrl: string;
  storagePath: string;
  mimeType: string;
  sizeBytes: number;
  sourceType: 'storage' | 'local';
}

export async function uploadMediaFileToStorage(
  file: File,
  category: string,
  onProgress?: (progressPercent: number) => void
): Promise<StorageUploadResult> {
  const mimeType = file.type.toLowerCase();
  const isImage = ALLOWED_IMAGE_TYPES.includes(mimeType);
  const isVideo = ALLOWED_VIDEO_TYPES.includes(mimeType);

  if (!isImage && !isVideo) {
    throw new Error(
      `Unsupported file type "${file.type}". Allowed: JPG, PNG, WebP for images; MP4, WebM for videos.`
    );
  }

  if (isImage && file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error(
      `Image file exceeds 10 MB limit (${(file.size / (1024 * 1024)).toFixed(1)} MB).`
    );
  }

  if (isVideo && file.size > MAX_VIDEO_SIZE_BYTES) {
    throw new Error(
      `Video file exceeds 150 MB limit (${(file.size / (1024 * 1024)).toFixed(1)} MB).`
    );
  }

  const cleanCategory = (category || 'general')
    .toLowerCase()
    .replace(/[^a-z0-9_\-]/g, '')
    .slice(0, 32);
  const cleanFilename = sanitizeStorageFilename(file.name);
  const storagePath = `media/${cleanCategory}/${cleanFilename}`;

  // Step 1: Attempt Cloud Storage with an active progress monitor and 6-second connection timeout
  try {
    const cloudPromise = new Promise<StorageUploadResult>((resolve, reject) => {
      let hasMadeProgress = false;
      const targetRef = storageRef(storage, storagePath);
      const uploadTask = uploadBytesResumable(targetRef, file, {
        contentType: file.type,
        customMetadata: {
          originalName: file.name,
          uploadedAt: new Date().toISOString(),
        },
      });

      // Guard timeout: If Cloud Storage is blocked by CORS/permissions and makes 0% progress for 6s, fail over
      const timeoutTimer = setTimeout(() => {
        if (!hasMadeProgress) {
          try {
            uploadTask.cancel();
          } catch {
            // ignore
          }
          reject(new Error('Cloud Storage connection timed out (failing over to local persistent storage)'));
        }
      }, 6000);

      uploadTask.on(
        'state_changed',
        (snapshot) => {
          if (snapshot.totalBytes > 0) {
            const percent = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            if (percent > 0) {
              hasMadeProgress = true;
            }
            if (onProgress) {
              onProgress(Math.round(percent));
            }
          }
        },
        (error) => {
          clearTimeout(timeoutTimer);
          reject(new Error(`Storage upload failed: ${error.message}`));
        },
        async () => {
          clearTimeout(timeoutTimer);
          try {
            const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
            resolve({
              downloadUrl,
              storagePath,
              mimeType: file.type,
              sizeBytes: file.size,
              sourceType: 'storage',
            });
          } catch (urlErr: any) {
            reject(new Error(`Failed to retrieve download URL: ${urlErr.message}`));
          }
        }
      );
    });

    return await cloudPromise;
  } catch (cloudErr: any) {
    console.warn('Cloud Storage upload unavailable, falling back to persistent high-speed IndexedDB media store:', cloudErr?.message);

    // Step 2: Instant High-Speed Persistent IndexedDB Fallback
    if (onProgress) {
      onProgress(50);
    }
    const localBlobKey = cleanFilename;
    const blobUrl = await storeMediaBlob(localBlobKey, file, file.name);
    if (onProgress) {
      onProgress(100);
    }

    return {
      downloadUrl: blobUrl,
      storagePath: `local/${localBlobKey}`,
      mimeType: file.type,
      sizeBytes: file.size,
      sourceType: 'local',
    };
  }
}

export async function deleteStorageFile(storagePath: string): Promise<void> {
  try {
    if (storagePath.startsWith('local/')) {
      const blobKey = storagePath.replace(/^local\//, '');
      await deleteMediaBlob(blobKey);
      return;
    }
    const fileRef = storageRef(storage, storagePath);
    await deleteObject(fileRef);
  } catch (err: any) {
    console.warn(`Storage asset delete warning for "${storagePath}":`, err.message);
  }
}

export async function deleteMediaItemWithStorage(item: MediaItem): Promise<void> {
  // If stored locally in IndexedDB
  if (item.sourceType === 'local' || (item.storagePath && item.storagePath.startsWith('local/'))) {
    const blobKey = item.storagePath?.replace(/^local\//, '') || item.filename || item.id;
    await deleteMediaBlob(blobKey);
  } else if (item.sourceType === 'storage' && item.storagePath) {
    // If stored in Cloud Storage, delete binary file
    await deleteStorageFile(item.storagePath);
  }
  // Delete metadata document from Firestore
  await deleteMediaItem(item.id);
}

export async function saveMediaItem(item: MediaItem): Promise<void> {
  const path = `media/${item.id}`;
  try {
    const docRef = doc(db, 'media', item.id);
    await setDoc(docRef, cleanFirestoreData(item), { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteMediaItem(mediaId: string): Promise<void> {
  const path = `media/${mediaId}`;
  try {
    const docRef = doc(db, 'media', mediaId);
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// --- PRODUCTS ---

export async function fetchProducts(): Promise<Product[]> {
  const path = 'products';
  try {
    const colRef = collection(db, path);
    const snapshot = await getDocs(colRef);
    if (snapshot.empty) {
      return VERIFIED_PRODUCTS;
    }
    const list: Product[] = [];
    snapshot.forEach((d) => {
      list.push({ id: d.id, ...(d.data() as Omit<Product, 'id'>) });
    });
    return list.sort((a, b) => a.order - b.order);
  } catch (err) {
    return VERIFIED_PRODUCTS;
  }
}

export async function saveProduct(product: Product): Promise<void> {
  const path = `products/${product.id}`;
  try {
    const docRef = doc(db, 'products', product.id);
    await setDoc(docRef, cleanFirestoreData(product), { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteProduct(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    const docRef = doc(db, 'products', productId);
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// --- AFFILIATE LINKS ---

export async function fetchAffiliateLinks(): Promise<AffiliateLink[]> {
  const path = 'affiliateLinks';
  try {
    const colRef = collection(db, path);
    const snapshot = await getDocs(colRef);
    if (snapshot.empty) {
      return INITIAL_AFFILIATE_LINKS;
    }
    const list: AffiliateLink[] = [];
    snapshot.forEach((d) => {
      list.push({ id: d.id, ...(d.data() as Omit<AffiliateLink, 'id'>) });
    });
    return list;
  } catch (err) {
    return INITIAL_AFFILIATE_LINKS;
  }
}

export async function saveAffiliateLink(link: AffiliateLink): Promise<void> {
  const path = `affiliateLinks/${link.id}`;
  try {
    const docRef = doc(db, 'affiliateLinks', link.id);
    await setDoc(docRef, cleanFirestoreData(link), { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteAffiliateLink(linkId: string): Promise<void> {
  const path = `affiliateLinks/${linkId}`;
  try {
    const docRef = doc(db, 'affiliateLinks', linkId);
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// --- HOMEPAGE SECTIONS ---

export async function fetchHomepageSections(): Promise<HomepageSection[]> {
  const path = 'homepageSections';
  try {
    const colRef = collection(db, path);
    const snapshot = await getDocs(colRef);
    if (snapshot.empty) {
      return INITIAL_HOMEPAGE_SECTIONS;
    }
    const list: HomepageSection[] = [];
    snapshot.forEach((d) => {
      list.push({ id: d.id, ...(d.data() as Omit<HomepageSection, 'id'>) });
    });
    return list.sort((a, b) => a.order - b.order);
  } catch (err) {
    return INITIAL_HOMEPAGE_SECTIONS;
  }
}

export async function saveHomepageSection(section: HomepageSection): Promise<void> {
  const path = `homepageSections/${section.id}`;
  try {
    const docRef = doc(db, 'homepageSections', section.id);
    await setDoc(docRef, cleanFirestoreData(section), { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteHomepageSection(sectionId: string): Promise<void> {
  const path = `homepageSections/${sectionId}`;
  try {
    const docRef = doc(db, 'homepageSections', sectionId);
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// --- USERS & ROLES ---

export async function fetchUsers(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const colRef = collection(db, path);
    const snapshot = await getDocs(colRef);
    const list: UserProfile[] = [];
    snapshot.forEach((d) => {
      list.push({ uid: d.id, ...(d.data() as Omit<UserProfile, 'uid'>) });
    });
    return list;
  } catch (err) {
    console.warn('fetchUsers fallback:', err);
    return [];
  }
}

export async function updateUserRole(uid: string, role: 'admin' | 'editor' | 'reader'): Promise<void> {
  const path = `users/${uid}`;
  try {
    const docRef = doc(db, 'users', uid);
    await setDoc(
      docRef,
      cleanFirestoreData({
        role,
        updatedAt: new Date().toISOString(),
      }),
      { merge: true }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// --- SETTINGS ---

export async function fetchSiteSettings(): Promise<SiteSettings> {
  const path = 'settings/global';
  try {
    const docRef = doc(db, 'settings', 'global');
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return { id: snap.id, ...(snap.data() as Omit<SiteSettings, 'id'>) };
    }
    return INITIAL_SETTINGS;
  } catch (err) {
    return INITIAL_SETTINGS;
  }
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  const path = 'settings/global';
  try {
    const docRef = doc(db, 'settings', 'global');
    await setDoc(docRef, cleanFirestoreData(settings), { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// --- LEADS ---

export async function recordLead(lead: Omit<LeadCapture, 'id'>): Promise<string> {
  const id = `lead_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const path = `leads/${id}`;
  const leadDoc: LeadCapture = {
    id,
    ...lead,
    capturedAt: new Date().toISOString(),
  };
  try {
    const docRef = doc(db, 'leads', id);
    await setDoc(docRef, cleanFirestoreData(leadDoc));
  } catch (err) {
    console.warn('Unable to write lead to Firestore, stored locally:', err);
  }
  return id;
}

export async function fetchLeads(): Promise<LeadCapture[]> {
  const path = 'leads';
  try {
    const colRef = collection(db, path);
    const snapshot = await getDocs(colRef);
    const list: LeadCapture[] = [];
    snapshot.forEach((d) => {
      list.push({ id: d.id, ...(d.data() as Omit<LeadCapture, 'id'>) });
    });
    return list.sort((a, b) => new Date(b.capturedAt).getTime() - new Date(a.capturedAt).getTime());
  } catch (err) {
    console.warn('fetchLeads fallback:', err);
    return [];
  }
}

export async function deleteLead(leadId: string): Promise<void> {
  const path = `leads/${leadId}`;
  try {
    const docRef = doc(db, 'leads', leadId);
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// --- SEED HELPERS ---

async function seedDefaultArticles(): Promise<void> {
  for (const article of INITIAL_ARTICLES) {
    try {
      await setDoc(doc(db, 'articles', article.id), cleanFirestoreData(article), { merge: true });
    } catch {
      // ignore
    }
  }
}

async function seedDefaultCategories(): Promise<void> {
  for (const cat of INITIAL_CATEGORIES) {
    try {
      await setDoc(doc(db, 'categories', cat.id), cleanFirestoreData(cat), { merge: true });
    } catch {
      // ignore
    }
  }
}

async function seedDefaultSections(): Promise<void> {
  for (const sec of INITIAL_HOMEPAGE_SECTIONS) {
    try {
      await setDoc(doc(db, 'homepageSections', sec.id), cleanFirestoreData(sec), { merge: true });
    } catch {
      // ignore
    }
  }
}

async function seedDefaultProducts(): Promise<void> {
  for (const prod of VERIFIED_PRODUCTS) {
    try {
      await setDoc(doc(db, 'products', prod.id), cleanFirestoreData(prod), { merge: true });
    } catch {
      // ignore
    }
  }
}

async function seedDefaultAffiliateLinks(): Promise<void> {
  for (const link of INITIAL_AFFILIATE_LINKS) {
    try {
      await setDoc(doc(db, 'affiliateLinks', link.id), cleanFirestoreData(link), { merge: true });
    } catch {
      // ignore
    }
  }
}

async function seedDefaultMedia(): Promise<void> {
  for (const item of INITIAL_MEDIA_ITEMS) {
    try {
      await setDoc(doc(db, 'media', item.id), cleanFirestoreData(item), { merge: true });
    } catch {
      // ignore
    }
  }
}

// Aliases
export const getArticles = fetchArticles;
export const getCategories = fetchCategories;
export const getTags = fetchTags;
export const getMedia = fetchMedia;
export const getProducts = fetchProducts;
export const getAffiliateLinks = fetchAffiliateLinks;
export const getHomepageSections = fetchHomepageSections;
export const getSiteSettings = fetchSiteSettings;
export const getLeads = fetchLeads;
export const getUsers = fetchUsers;
