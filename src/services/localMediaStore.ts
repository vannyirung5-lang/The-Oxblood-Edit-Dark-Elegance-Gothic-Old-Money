/**
 * Local Media Storage Service (IndexedDB)
 * Provides reliable persistent storage for binary media (images and large video files)
 * directly in the browser, bypassing Cloud Storage CORS or bucket permission blocks.
 */

const DB_NAME = 'lux_media_blob_store';
const STORE_NAME = 'media_blobs';
const DB_VERSION = 1;

let dbPromise: Promise<IDBDatabase> | null = null;

function getIDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is not supported in this environment.'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(new Error(`IndexedDB error: ${request.error?.message || 'Unknown'}`));
    };
  });

  return dbPromise;
}

export interface StoredBlobRecord {
  id: string;
  blob: Blob;
  mimeType: string;
  name: string;
  sizeBytes: number;
  createdAt: string;
}

// In-memory cache for generated object URLs
const objectUrlCache = new Map<string, string>();

/**
 * Stores a binary File or Blob in IndexedDB.
 */
export async function storeMediaBlob(id: string, file: File | Blob, name: string): Promise<string> {
  const db = await getIDB();
  const record: StoredBlobRecord = {
    id,
    blob: file,
    mimeType: file.type,
    name: name || 'media_asset',
    sizeBytes: file.size,
    createdAt: new Date().toISOString(),
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const request = store.put(record);

    request.onsuccess = () => {
      // Revoke any previous cached object URL
      if (objectUrlCache.has(id)) {
        URL.revokeObjectURL(objectUrlCache.get(id)!);
      }
      const objectUrl = URL.createObjectURL(file);
      objectUrlCache.set(id, objectUrl);
      resolve(objectUrl);
    };

    request.onerror = () => {
      reject(new Error(`Failed to store media blob in IndexedDB: ${request.error?.message}`));
    };
  });
}

/**
 * Retrieves a media Blob from IndexedDB and returns a live object URL.
 */
export async function getMediaBlobUrl(id: string): Promise<string | null> {
  if (objectUrlCache.has(id)) {
    return objectUrlCache.get(id)!;
  }

  try {
    const db = await getIDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.get(id);

      request.onsuccess = () => {
        const record = request.result as StoredBlobRecord | undefined;
        if (record && record.blob) {
          const url = URL.createObjectURL(record.blob);
          objectUrlCache.set(id, url);
          resolve(url);
        } else {
          resolve(null);
        }
      };

      request.onerror = () => {
        reject(new Error(`Failed to get media blob from IndexedDB: ${request.error?.message}`));
      };
    });
  } catch (err) {
    console.warn('Error reading from IndexedDB:', err);
    return null;
  }
}

/**
 * Deletes a media blob from IndexedDB.
 */
export async function deleteMediaBlob(id: string): Promise<void> {
  if (objectUrlCache.has(id)) {
    URL.revokeObjectURL(objectUrlCache.get(id)!);
    objectUrlCache.delete(id);
  }

  try {
    const db = await getIDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (err) {
    console.warn('Error deleting media blob from IndexedDB:', err);
  }
}

/**
 * Convert small file to Data URL as inline fallback.
 */
export function fileToDataUrl(file: File | Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Failed to read file as data URL'));
    reader.readAsDataURL(file);
  });
}
