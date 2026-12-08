// Draft recovery — autosaves in-progress field forms to IndexedDB so they
// survive browser/app crashes. Restores the user to exactly where they left off.

import { db, kvGet, kvSet } from "./fieldDB";

export async function saveDraft(entityType, entityId, section, data) {
  const existing = await db.draftSnapshots
    .where("[entityType+entityId]")
    .equals([entityType, entityId])
    .first();

  const snapshot = {
    entityType,
    entityId,
    section,
    data: JSON.stringify(data),
    updatedAt: new Date().toISOString(),
  };

  if (existing) {
    return db.draftSnapshots.update(existing.id, snapshot);
  }
  return db.draftSnapshots.add({ ...snapshot, createdAt: new Date().toISOString() });
}

export async function getDraft(entityType, entityId) {
  const row = await db.draftSnapshots
    .where("[entityType+entityId]")
    .equals([entityType, entityId])
    .first();
  if (!row) return null;
  return { section: row.section, data: JSON.parse(row.data), updatedAt: row.updatedAt };
}

export async function clearDraft(entityType, entityId) {
  const row = await db.draftSnapshots
    .where("[entityType+entityId]")
    .equals([entityType, entityId])
    .first();
  if (row) return db.draftSnapshots.delete(row.id);
}

export async function getAllDrafts() {
  return db.draftSnapshots.orderBy("updatedAt").reverse().toArray();
}

export async function setLastDraftRecovery(entityType, entityId, timestamp) {
  return kvSet(`draft_recovered_${entityType}_${entityId}`, timestamp);
}

export async function getLastDraftRecovery(entityType, entityId) {
  return kvGet(`draft_recovered_${entityType}_${entityId}`, null);
}