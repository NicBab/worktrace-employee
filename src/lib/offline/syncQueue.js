// Offline mutation queue — every field mutation is queued here before hitting the server.
// Supports dependency chains (child records wait for parent server IDs), idempotency keys,
// retry tracking, and priority ordering.

import { db, SYNC_STATUS, OP_TYPE, SYNC_PRIORITY } from "./fieldDB";

// Generate a unique client operation ID (used as idempotency key)
export function generateOperationId() {
  return `op_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

// Generate a local entity ID for records created offline (no server ID yet)
export function generateLocalId() {
  return `local_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

// Enqueue a mutation. If it depends on other operations (e.g. a DLR labor entry
// depends on the DLR being created first), pass dependencyIds — those operations
// must reach SYNCED status before this one can sync.
export async function enqueueOperation({
  clientOperationId = generateOperationId(),
  entityType,
  serverEntityId = null,
  localEntityId = null,
  operationType,
  payload,
  dependencyIds = [],
  priority = SYNC_PRIORITY[entityType] || SYNC_PRIORITY.default,
  metadata = {},
}) {
  const hasPendingDeps = dependencyIds.length > 0;

  const op = {
    clientOperationId,
    entityType,
    serverEntityId,
    localEntityId,
    operationType,
    payloadVersion: 1,
    payload: JSON.stringify(payload),
    status: hasPendingDeps ? SYNC_STATUS.WAITING_DEPENDENCY : SYNC_STATUS.PENDING,
    retryCount: 0,
    dependencyIds: dependencyIds.length > 0 ? dependencyIds.join(",") : "",
    createdLocallyAt: new Date().toISOString(),
    firstAttemptAt: null,
    lastAttemptAt: null,
    syncedAt: null,
    failureCode: null,
    failureMessage: null,
    priority,
    metadata: JSON.stringify(metadata),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const id = await db.syncOperations.add(op);
  return { id, clientOperationId };
}

// Get all operations that are ready to sync (pending, not blocked by dependencies).
// Ordered by priority then creation time.
export async function getSyncableOperations(limit = 50) {
  const all = await db.syncOperations.toArray();
  const syncedIds = new Set(
    all.filter((o) => o.status === SYNC_STATUS.SYNCED).map((o) => o.id)
  );

  const ready = all.filter((op) => {
    if (op.status !== SYNC_STATUS.PENDING && op.status !== SYNC_STATUS.FAILED) return false;
    if (!op.dependencyIds) return true;
    const deps = op.dependencyIds.split(",").filter(Boolean).map(Number);
    return deps.every((depId) => syncedIds.has(depId));
  });

  ready.sort((a, b) => (a.priority - b.priority) || (a.createdAt < b.createdAt ? -1 : 1));
  return ready.slice(0, limit);
}

export async function getOperation(id) {
  return db.syncOperations.get(id);
}

export async function updateOperation(id, updates) {
  return db.syncOperations.update(id, { ...updates, updatedAt: new Date().toISOString() });
}

export async function markSyncing(id) {
  return updateOperation(id, {
    status: SYNC_STATUS.SYNCING,
    firstAttemptAt: new Date().toISOString(),
    lastAttemptAt: new Date().toISOString(),
  });
}

export async function markSynced(id, serverEntityId) {
  return updateOperation(id, {
    status: SYNC_STATUS.SYNCED,
    serverEntityId: serverEntityId || null,
    syncedAt: new Date().toISOString(),
    failureCode: null,
    failureMessage: null,
  });
}

export async function markFailed(id, failureCode, failureMessage) {
  const op = await getOperation(id);
  return updateOperation(id, {
    status: SYNC_STATUS.FAILED,
    retryCount: (op?.retryCount || 0) + 1,
    failureCode,
    failureMessage,
    lastAttemptAt: new Date().toISOString(),
  });
}

export async function markConflict(id, conflictId) {
  const op = await getOperation(id);
  const existingMeta = op ? op_meta(op) : {};
  return updateOperation(id, {
    status: SYNC_STATUS.CONFLICT,
    failureCode: "CONFLICT",
    failureMessage: "Server has a newer version of this record",
    metadata: JSON.stringify({ ...existingMeta, conflictId }),
  });
}

// Resolve a local entity ID to its server ID by looking up the synced operation
// that created it.
export async function resolveLocalId(localEntityId) {
  if (!localEntityId || !localEntityId.startsWith("local_")) return localEntityId;
  const op = await db.syncOperations
    .where("localEntityId")
    .equals(localEntityId)
    .filter((o) => o.status === SYNC_STATUS.SYNCED)
    .first();
  return op?.serverEntityId || null;
}

// Count operations by status for the sync center UI
export async function getSyncCounts() {
  const all = await db.syncOperations.toArray();
  const counts = {};
  for (const op of all) {
    counts[op.status] = (counts[op.status] || 0) + 1;
  }
  return {
    pending: counts[SYNC_STATUS.PENDING] || 0,
    waitingDependency: counts[SYNC_STATUS.WAITING_DEPENDENCY] || 0,
    syncing: counts[SYNC_STATUS.SYNCING] || 0,
    synced: counts[SYNC_STATUS.SYNCED] || 0,
    failed: counts[SYNC_STATUS.FAILED] || 0,
    conflict: counts[SYNC_STATUS.CONFLICT] || 0,
    cancelled: counts[SYNC_STATUS.CANCELLED] || 0,
    total: all.length,
  };
}

export async function getAllOperations() {
  return db.syncOperations.orderBy("createdAt").reverse().toArray();
}

export async function cancelOperation(id) {
  return updateOperation(id, { status: SYNC_STATUS.CANCELLED });
}

export async function clearSyncedOperations() {
  return db.syncOperations.where("status").equals(SYNC_STATUS.SYNCED).delete();
}

// helper for markConflict metadata merge
function op_meta(op) {
  try { return JSON.parse(op.metadata || "{}"); } catch { return {}; }
}