/**
 * Client-side IndexedDB cache for photo images (thumbnails + recently viewed).
 * Max size 1GB; LRU eviction when over limit.
 */

const DB_NAME = "photos-app-cache"
const DB_VERSION = 1
const STORE_IMAGES = "images"
const STORE_META = "meta"
const META_KEY = "totalBytes"
const MAX_BYTES = 1024 * 1024 * 1024 // 1GB

export type CacheEntry = {
  url: string
  blob: Blob
  size: number
  lastAccessed: number
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onerror = () => reject(req.error)
    req.onsuccess = () => resolve(req.result)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE_IMAGES)) {
        const store = db.createObjectStore(STORE_IMAGES, { keyPath: "url" })
        store.createIndex("lastAccessed", "lastAccessed", { unique: false })
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: "key" })
      }
    }
  })
}

function getMeta(db: IDBDatabase): Promise<number> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_META, "readonly")
    const req = tx.objectStore(STORE_META).get(META_KEY)
    req.onsuccess = () => resolve((req.result?.totalBytes as number) ?? 0)
    req.onerror = () => reject(req.error)
  })
}

function setMeta(db: IDBDatabase, totalBytes: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_META, "readwrite")
    const req = tx.objectStore(STORE_META).put({ key: META_KEY, totalBytes })
    req.onsuccess = () => resolve()
    req.onerror = () => reject(req.error)
  })
}

function getAllEntries(db: IDBDatabase): Promise<CacheEntry[]> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_IMAGES, "readonly")
    const req = tx.objectStore(STORE_IMAGES).getAll()
    req.onsuccess = () => resolve(req.result ?? [])
    req.onerror = () => reject(req.error)
  })
}

function getEntry(db: IDBDatabase, url: string): Promise<CacheEntry | undefined> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_IMAGES, "readonly")
    const req = tx.objectStore(STORE_IMAGES).get(url)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

function putEntry(db: IDBDatabase, entry: CacheEntry): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_IMAGES, "readwrite")
    const req = tx.objectStore(STORE_IMAGES).put(entry)
    req.onsuccess = () => resolve()
    req.onerror = () => reject(req.error)
  })
}

function deleteEntry(db: IDBDatabase, url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_IMAGES, "readwrite")
    const req = tx.objectStore(STORE_IMAGES).delete(url)
    req.onsuccess = () => resolve()
    req.onerror = () => reject(req.error)
  })
}

async function evictToLimit(db: IDBDatabase, limitBytes: number): Promise<void> {
  let total = await getMeta(db)
  if (total <= limitBytes) return

  const entries = await getAllEntries(db)
  entries.sort((a, b) => a.lastAccessed - b.lastAccessed)

  for (const entry of entries) {
    if (total <= limitBytes) break
    await deleteEntry(db, entry.url)
    total -= entry.size
  }
  await setMeta(db, total)
}

/**
 * Get a cached image blob by URL, or null if not in cache.
 * Updates lastAccessed when found.
 */
export async function cacheGet(url: string): Promise<Blob | null> {
  if (!url || url.startsWith("data:") || url.startsWith("blob:")) return null
  const db = await openDB()
  try {
    const entry = await getEntry(db, url)
    if (!entry) return null
    await putEntry(db, { ...entry, lastAccessed: Date.now() })
    return entry.blob
  } finally {
    db.close()
  }
}

/**
 * Fetch the image, store in cache, and run LRU eviction if over 1GB.
 * Returns the blob.
 */
export async function cacheSet(url: string, blob: Blob): Promise<void> {
  if (!url || url.startsWith("data:") || url.startsWith("blob:")) return
  const size = blob.size
  const db = await openDB()
  try {
    const existing = await getEntry(db, url)
    let total = await getMeta(db)
    if (existing) total -= existing.size
    total += size
    await putEntry(db, {
      url,
      blob,
      size,
      lastAccessed: Date.now(),
    })
    await setMeta(db, total)
    await evictToLimit(db, MAX_BYTES)
  } finally {
    db.close()
  }
}

/**
 * Get image blob from cache or fetch from network, then cache and return blob.
 */
export async function cacheGetOrFetch(url: string): Promise<Blob> {
  const cached = await cacheGet(url)
  if (cached) return cached
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Failed to load image: ${res.status}`)
  const blob = await res.blob()
  await cacheSet(url, blob)
  return blob
}
