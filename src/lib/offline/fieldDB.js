// IndexedDB persistence layer for offline field operations.
// Minimal raw IndexedDB wrapper — no external dependencies, so it works
// with Vite without pre-bundling issues. All offline drafts, cached job
// packages, mutation queue, photos, and sync state live here so they
// survive browser/app restarts.

export const SYNC_STATUS = {
  PENDING: "pending",
  WAITING_DEPENDENCY: "waiting_dependency",
  SYNCING: "syncing",
  SYNCED: "synced",
  FAILED: "failed",
  CONFLICT: "conflict",
  CANCELLED: "cancelled",
};

export const OP_TYPE = {
  CREATE: "create",
  UPDATE: "update",
  DELETE: "delete",
  STATUS_CHANGE: "status_change",
  SIGNATURE: "signature",
  PHOTO_UPLOAD: "photo_upload",
};

// Sync priority — lower number = higher priority (dependencies still take precedence)
export const SYNC_PRIORITY = {
  status_change: 1,
  signature: 2,
  jsa: 3,
  dlr: 4,
  dlr_labor_entry: 5,
  dlr_material_entry: 6,
  dlr_equipment_entry: 6,
  work_order: 7,
  photo_upload: 8,
  default: 9,
};

const DB_NAME = "worktrace_field";
const DB_VERSION = 2;

// Store definitions: [name, keyPath, indexes]
const STORES = [
  ["cachedEntities", "localId", ["entityType", "serverId", "[entityType+serverId]", "organizationId", "membershipId", "syncStatus", "updatedAt"]],
  ["syncOperations", "id", ["clientOperationId", "entityType", "serverEntityId", "localEntityId", "status", "priority", "createdAt", "dependencyIds"]],
  ["syncConflicts", "id", ["syncOperationId", "entityType", "status", "createdAt"]],
  ["photoQueue", "id", ["workOrderId", "category", "syncStatus", "capturedAt", "localBlobKey"]],
  ["draftSnapshots", "id", ["[entityType+entityId]", "entityType", "entityId", "section", "updatedAt"]],
  ["offlinePackages", "id", ["workOrderId", "membershipId", "status", "downloadedAt", "expiresAt"]],
  ["syncEvents", "id", ["type", "createdAt"]],
  ["kvStore", "key", []],
];

let _db = null;
let _nextId = 1;

function openDB() {
  if (_db) return Promise.resolve(_db);
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const [name, keyPath, indexes] of STORES) {
        if (!db.objectStoreNames.contains(name)) {
          const store = db.createObjectStore(name, { keyPath, autoIncrement: true });
          for (const idx of indexes) {
            // Compound indexes use "[fieldA+fieldB]" as the index name;
            // the actual keyPath must be an array of property names.
            const isCompound = idx.startsWith("[") && idx.endsWith("]");
            const idxKeyPath = isCompound ? idx.slice(1, -1).split("+") : idx;
            const isUnique = idx === "clientOperationId" || idx === "[entityType+serverId]";
            store.createIndex(idx, idxKeyPath, { unique: isUnique });
          }
        }
      }
    };
    req.onsuccess = () => { _db = req.result; resolve(_db); };
    req.onerror = () => reject(req.error);
  });
}

function tx(db, storeName, mode = "readonly") {
  return db.transaction(storeName, mode).objectStore(storeName);
}

function promisify(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// ─── Generic CRUD helpers ────────────────────────────────────────────────────

async function storeAdd(storeName, data) {
  const db = await openDB();
  return promisify(tx(db, storeName, "readwrite").add(data));
}

async function storePut(storeName, data) {
  const db = await openDB();
  return promisify(tx(db, storeName, "readwrite").put(data));
}

async function storeGet(storeName, key) {
  const db = await openDB();
  return promisify(tx(db, storeName).get(key));
}

async function storeGetAll(storeName) {
  const db = await openDB();
  return promisify(tx(db, storeName).getAll());
}

async function storeGetByIndex(storeName, indexName, value) {
  const db = await openDB();
  const store = tx(db, storeName);
  const index = store.index(indexName);
  return promisify(index.get(value));
}

async function storeGetAllByIndex(storeName, indexName, value) {
  const db = await openDB();
  const store = tx(db, storeName);
  const index = store.index(indexName);
  return promisify(index.getAll(value));
}

async function storeUpdate(storeName, key, updates) {
  const db = await openDB();
  const store = tx(db, storeName, "readwrite");
  const existing = await promisify(store.get(key));
  if (!existing) return null;
  const merged = { ...existing, ...updates };
  return promisify(store.put(merged));
}

async function storeDelete(storeName, key) {
  const db = await openDB();
  return promisify(tx(db, storeName, "readwrite").delete(key));
}

async function storeClear(storeName) {
  const db = await openDB();
  return promisify(tx(db, storeName, "readwrite").clear());
}

async function storeCount(storeName) {
  const db = await openDB();
  return promisify(tx(db, storeName).count());
}

async function storeDeleteByIndex(storeName, indexName, value) {
  const db = await openDB();
  const store = tx(db, storeName, "readwrite");
  const index = store.index(indexName);
  const keys = await promisify(index.getAllKeys(value));
  return Promise.all(keys.map((k) => promisify(store.delete(k))));
}

// ─── Cached Entity helpers ──────────────────────────────────────────────────

export async function cacheEntity(entityType, record, { membershipId } = {}) {
  const existing = await storeGetByIndex("cachedEntities", "[entityType+serverId]", [entityType, record.id]);

  const data = {
    entityType,
    serverId: record.id,
    organizationId: record.organizationId,
    membershipId: membershipId || null,
    data: record,
    serverVersion: record.updated_date || record.updatedAt || null,
    serverUpdatedAt: record.updated_date || record.updatedAt || null,
    localUpdatedAt: new Date().toISOString(),
    syncStatus: "synced",
  };

  if (existing) {
    return storeUpdate("cachedEntities", existing.localId, data);
  }
  return storeAdd("cachedEntities", data);
}

export async function getCachedEntity(entityType, serverId) {
  return storeGetByIndex("cachedEntities", "[entityType+serverId]", [entityType, serverId]);
}

export async function listCachedEntities(entityType, { membershipId } = {}) {
  const all = await storeGetAllByIndex("cachedEntities", "entityType", entityType);
  if (membershipId) {
    return all.filter((e) => e.membershipId === membershipId || !e.membershipId);
  }
  return all;
}

export async function clearCachedEntities(entityType) {
  return storeDeleteByIndex("cachedEntities", "entityType", entityType);
}

// ─── Sync Operations ─────────────────────────────────────────────────────────

export async function addSyncOperation(op) {
  return storeAdd("syncOperations", op);
}

export async function getSyncOperation(id) {
  return storeGet("syncOperations", id);
}

export async function updateSyncOperation(id, updates) {
  return storeUpdate("syncOperations", id, { ...updates, updatedAt: new Date().toISOString() });
}

export async function getAllSyncOperations() {
  const all = await storeGetAll("syncOperations");
  return all.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export async function getSyncOperationsByStatus(status) {
  return storeGetAllByIndex("syncOperations", "status", status);
}

export async function deleteSyncOperationsByStatus(status) {
  return storeDeleteByIndex("syncOperations", "status", status);
}

export async function countSyncOperationsByStatus(status) {
  const db = await openDB();
  const store = tx(db, "syncOperations");
  const index = store.index("status");
  return promisify(index.count(status));
}

// ─── Sync Conflicts ──────────────────────────────────────────────────────────

export async function addSyncConflict(conflict) {
  return storeAdd("syncConflicts", conflict);
}

export async function getSyncConflict(id) {
  return storeGet("syncConflicts", id);
}

export async function updateSyncConflict(id, updates) {
  return storeUpdate("syncConflicts", id, updates);
}

export async function getUnresolvedConflicts() {
  return storeGetAllByIndex("syncConflicts", "status", "unresolved");
}

// ─── Draft Snapshots ─────────────────────────────────────────────────────────

export async function saveDraftSnapshot(snapshot) {
  const existing = await storeGetByIndex("draftSnapshots", "[entityType+entityId]", [snapshot.entityType, snapshot.entityId]);
  if (existing) {
    return storeUpdate("draftSnapshots", existing.id, snapshot);
  }
  return storeAdd("draftSnapshots", { ...snapshot, createdAt: new Date().toISOString() });
}

export async function getDraftSnapshot(entityType, entityId) {
  return storeGetByIndex("draftSnapshots", "[entityType+entityId]", [entityType, entityId]);
}

export async function clearDraftSnapshot(entityType, entityId) {
  const existing = await storeGetByIndex("draftSnapshots", "[entityType+entityId]", [entityType, entityId]);
  if (existing) return storeDelete("draftSnapshots", existing.id);
}

export async function getAllDraftSnapshots() {
  const all = await storeGetAll("draftSnapshots");
  return all.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
}

// ─── Offline Packages ───────────────────────────────────────────────────────

export async function putOfflinePackage(pkg) {
  return storePut("offlinePackages", pkg);
}

// ─── KV store ────────────────────────────────────────────────────────────────

export async function kvGet(key, fallback = null) {
  const row = await storeGet("kvStore", key);
  return row ? row.value : fallback;
}

export async function kvSet(key, value) {
  const existing = await storeGet("kvStore", key);
  const data = { key, value, updatedAt: new Date().toISOString() };
  if (existing) return storeUpdate("kvStore", key, data);
  return storeAdd("kvStore", data);
}

// ─── Photo Queue ──────────────────────────────────────────────────────────────

export async function addPhoto(photo) {
  return storeAdd("photoQueue", photo);
}

export async function getPhotosByWorkOrder(workOrderId) {
  return storeGetAllByIndex("photoQueue", "workOrderId", workOrderId);
}

export async function countPhotos() {
  return storeCount("photoQueue");
}

// ─── Storage estimation ─────────────────────────────────────────────────────

export async function getStorageEstimate() {
  if (navigator.storage?.estimate) {
    const { usage = 0, quota = 0 } = await navigator.storage.estimate();
    return { usage, quota };
  }
  return { usage: 0, quota: 0 };
}

// ─── Sync Events (audit log) ─────────────────────────────────────────────────

export async function addSyncEvent(event) {
  return storeAdd("syncEvents", { ...event, createdAt: new Date().toISOString() });
}

// ─── Storage management ──────────────────────────────────────────────────────

export async function clearCompletedJobCache() {
  const all = await storeGetAllByIndex("cachedEntities", "entityType", "work_order");
  const toDelete = all.filter((r) => r.data?.status === "completed" || r.data?.status === "cancelled");
  await Promise.all(toDelete.map((r) => storeDelete("cachedEntities", r.localId)));
  return toDelete.length;
}

// Expose a db-like object for compatibility with code that references db.storeName
export const db = {
  cachedEntities: {
    where: (indexName) => ({
      equals: (value) => ({
        first: async () => storeGetByIndex("cachedEntities", indexName, value),
        toArray: async () => storeGetAllByIndex("cachedEntities", indexName, value),
        count: async () => {
          const all = await storeGetAllByIndex("cachedEntities", indexName, value);
          return all.length;
        },
        delete: async () => storeDeleteByIndex("cachedEntities", indexName, value),
      }),
    }),
    add: (data) => storeAdd("cachedEntities", data),
    put: (data) => storePut("cachedEntities", data),
    update: (key, data) => storeUpdate("cachedEntities", key, data),
    get: (key) => storeGet("cachedEntities", key),
    toArray: () => storeGetAll("cachedEntities"),
    bulkDelete: (keys) => Promise.all(keys.map((k) => storeDelete("cachedEntities", k))),
    count: () => storeCount("cachedEntities"),
  },
  syncOperations: {
    where: (indexName) => ({
      equals: (value) => ({
        first: async () => storeGetByIndex("syncOperations", indexName, value),
        toArray: async () => storeGetAllByIndex("syncOperations", indexName, value),
        filter: async (fn) => {
          const all = await storeGetAllByIndex("syncOperations", indexName, value);
          const filtered = all.filter(fn);
          return {
            first: async () => filtered[0] || null,
            toArray: async () => filtered,
          };
        },
        delete: async () => storeDeleteByIndex("syncOperations", indexName, value),
      }),
    }),
    add: (data) => storeAdd("syncOperations", data),
    update: (key, data) => storeUpdate("syncOperations", key, data),
    get: (key) => storeGet("syncOperations", key),
    toArray: () => storeGetAll("syncOperations"),
    count: () => storeCount("syncOperations"),
    orderBy: () => ({
      reverse: () => ({
        toArray: async () => {
          const all = await storeGetAll("syncOperations");
          return all.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
        },
      }),
    }),
  },
  syncConflicts: {
    where: (indexName) => ({
      equals: (value) => ({
        toArray: async () => storeGetAllByIndex("syncConflicts", indexName, value),
      }),
    }),
    add: (data) => storeAdd("syncConflicts", data),
    update: (key, data) => storeUpdate("syncConflicts", key, data),
    get: (key) => storeGet("syncConflicts", key),
  },
  draftSnapshots: {
    where: (indexName) => ({
      equals: (value) => ({
        first: async () => storeGetByIndex("draftSnapshots", indexName, value),
      }),
    }),
    add: (data) => storeAdd("draftSnapshots", data),
    update: (key, data) => storeUpdate("draftSnapshots", key, data),
    delete: (key) => storeDelete("draftSnapshots", key),
    orderBy: () => ({
      reverse: () => ({
        toArray: async () => {
          const all = await storeGetAll("draftSnapshots");
          return all.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
        },
      }),
    }),
  },
  offlinePackages: {
    put: (data) => storePut("offlinePackages", data),
  },
  photoQueue: {
    count: () => storeCount("photoQueue"),
    add: (data) => storeAdd("photoQueue", data),
  },
  kvStore: {
    get: (key) => storeGet("kvStore", key),
    add: (data) => storeAdd("kvStore", data),
    update: (key, data) => storeUpdate("kvStore", key, data),
  },
  syncEvents: {
    add: (data) => storeAdd("syncEvents", data),
  },
};